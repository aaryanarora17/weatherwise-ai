from datetime import date, datetime, timedelta, timezone
import math
import httpx
from fastapi import HTTPException

GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search"
WEATHER_URL = "https://api.open-meteo.com/v1/forecast"
ARCHIVE_URL = "https://archive-api.open-meteo.com/v1/archive"
DAILY_FIELDS = (
    "temperature_2m_max",
    "temperature_2m_min",
    "precipitation_sum",
    "weather_code",
    "sunrise",
    "sunset",
    "wind_speed_10m_max",
)
EARLIEST_ARCHIVE_DATE = date(1940, 1, 1)


def today():
    return datetime.now(timezone.utc).date()


def limits():
    return {
        "min_date": "1940-01-01",
        "max_date": (today() + timedelta(days=15)).isoformat(),
        "max_range_days": 31,
    }


def validate_range(start, end):
    if start > end:
        raise HTTPException(422, "Start date cannot be after end date.")
    if (end - start).days > 30:
        raise HTTPException(422, "Select at most 31 days per request.")
    if start < EARLIEST_ARCHIVE_DATE or end > today() + timedelta(days=15):
        raise HTTPException(
            422,
            f"Dates must be between 1940-01-01 and {limits()['max_date']} (UTC boundary).",
        )


async def request_json(url, params):
    try:
        async with httpx.AsyncClient(timeout=20) as client:
            response = await client.get(url, params=params)
            response.raise_for_status()
            data = response.json()
            if not isinstance(data, dict) or data.get("error"):
                raise ValueError()
            return data
    except httpx.TimeoutException:
        raise HTTPException(504, "Weather provider timed out. Please retry.")
    except (httpx.HTTPError, ValueError):
        raise HTTPException(
            502,
            "Weather provider could not fulfill this request. Please retry or choose another location/date.",
        )


async def search_locations(query):
    query = query.strip()
    if "," in query:
        parts = query.split(",")
        try:
            lat, lon = map(float, parts)
            if (
                not math.isfinite(lat)
                or not math.isfinite(lon)
                or not -90 <= lat <= 90
                or not -180 <= lon <= 180
            ):
                raise ValueError()
        except ValueError:
            # City and region queries are supported as ordinary text.
            if any(c.isdigit() for c in query):
                raise HTTPException(
                    422,
                    "Coordinates must be latitude, longitude within -90..90 and -180..180.",
                )
        else:
            return [
                {
                    "id": None,
                    "name": f"{lat:.4f}, {lon:.4f}",
                    "country": None,
                    "admin1": None,
                    "latitude": lat,
                    "longitude": lon,
                }
            ]
    data = await request_json(
        GEOCODING_URL, {"name": query, "count": 10, "language": "en", "format": "json"}
    )
    return [
        {
            k: p.get(k)
            for k in ("id", "name", "country", "admin1", "latitude", "longitude")
        }
        for p in data.get("results", [])
    ]


async def get_coordinates(query, location_id=None):
    places = await search_locations(query)
    if location_id is not None:
        places = [p for p in places if p["id"] == location_id]
    if not places:
        raise HTTPException(
            404, "Location not found. Try a nearby city or GPS coordinates."
        )
    if len(places) > 1:
        raise HTTPException(
            409,
            {
                "message": "Choose a location from the suggestions.",
                "suggestions": places,
            },
        )
    return places[0]


def validate_daily(data, start=None, end=None):
    daily = data.get("daily", {})
    times = daily.get("time", [])
    if not times or any(
        not isinstance(daily.get(k), list) or len(daily[k]) != len(times)
        for k in DAILY_FIELDS
    ):
        raise HTTPException(502, "Weather provider returned incomplete daily arrays.")
    if start is not None:
        expected = [
            (start + timedelta(days=i)).isoformat()
            for i in range((end - start).days + 1)
        ]
        if times != expected:
            raise HTTPException(
                502, "Weather provider did not return every requested date."
            )
    if all(v is None for v in daily["temperature_2m_max"]):
        raise HTTPException(
            422, "Weather data is not available for this location and date range."
        )
    return data


async def get_weather(latitude, longitude):
    data = await request_json(
        WEATHER_URL,
        {
            "latitude": latitude,
            "longitude": longitude,
            "timezone": "auto",
            "forecast_days": 5,
            "current": "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
            "hourly": "temperature_2m",
            "daily": ",".join(DAILY_FIELDS),
        },
    )
    validate_daily(data)
    if not isinstance(data.get("current"), dict):
        raise HTTPException(502, "Current weather is unavailable.")
    return data


async def get_weather_by_date(latitude, longitude, start_date, end_date):
    validate_range(start_date, end_date)
    cutoff = today() - timedelta(days=5)
    segments = []
    if start_date < cutoff:
        segments.append(
            (ARCHIVE_URL, start_date, min(end_date, cutoff - timedelta(days=1)))
        )
    if end_date >= cutoff:
        segments.append((WEATHER_URL, max(start_date, cutoff), end_date))
    parts = []
    for url, start, end in segments:
        data = await request_json(
            url,
            {
                "latitude": latitude,
                "longitude": longitude,
                "start_date": start.isoformat(),
                "end_date": end.isoformat(),
                "daily": ",".join(DAILY_FIELDS),
                "timezone": "auto",
            },
        )
        validate_daily(data, start, end)
        parts.append({"source": url, "response": data})
    daily = {
        key: [v for p in parts for v in p["response"]["daily"][key]]
        for key in ("time", *DAILY_FIELDS)
    }
    return {
        "daily": daily,
        "daily_units": parts[0]["response"].get("daily_units", {}),
        "timezone": parts[0]["response"].get("timezone"),
        "provider_responses": parts,
        "retrieved_at": datetime.now(timezone.utc).isoformat(),
        "has_missing_data": any(v is None for key in DAILY_FIELDS for v in daily[key]),
    }
