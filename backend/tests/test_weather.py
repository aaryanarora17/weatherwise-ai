from datetime import date, timedelta
import httpx
import pytest
from fastapi import HTTPException
from services import weather_service as service


def daily(start, end):
    times = [
        (start + timedelta(days=i)).isoformat() for i in range((end - start).days + 1)
    ]
    return {
        "daily": {
            "time": times,
            **{key: [10] * len(times) for key in service.DAILY_FIELDS},
        },
        "daily_units": {"temperature_2m_max": "°C"},
        "timezone": "UTC",
    }


@pytest.mark.parametrize(
    "start,end",
    [
        (date(1939, 12, 31), date(1940, 1, 1)),
        (date(2026, 1, 2), date(2026, 1, 1)),
        (date(2026, 1, 1), date(2026, 2, 1)),
        (service.today(), service.today() + timedelta(days=16)),
    ],
)
def test_invalid_ranges(start, end):
    with pytest.raises(HTTPException) as error:
        service.validate_range(start, end)
    assert error.value.status_code == 422


async def test_coordinate_validation():
    result = await service.search_locations("28.6, 77.2")
    assert result[0]["latitude"] == 28.6
    for text in ("91, 0", "0, 181", "nan, 25", "12, 20, 30"):
        with pytest.raises(HTTPException):
            await service.search_locations(text)


async def test_ambiguous_location_requires_selection(monkeypatch):
    async def search(q):
        return [{"id": 1, "name": "London"}, {"id": 2, "name": "London"}]

    monkeypatch.setattr(service, "search_locations", search)
    with pytest.raises(HTTPException) as error:
        await service.get_coordinates("London")
    assert error.value.status_code == 409
    assert (await service.get_coordinates("London", 2))["id"] == 2


async def test_missing_location(monkeypatch):
    async def search(q):
        return []

    monkeypatch.setattr(service, "search_locations", search)
    with pytest.raises(HTTPException) as error:
        await service.get_coordinates("Unknown")
    assert error.value.status_code == 404


async def test_range_split_has_no_gaps_or_duplicates(monkeypatch):
    now = date(2026, 6, 20)
    monkeypatch.setattr(service, "today", lambda: now)
    calls = []

    async def request(url, params):
        calls.append((url, params))
        assert "time" not in params["daily"].split(",")
        return daily(
            date.fromisoformat(params["start_date"]),
            date.fromisoformat(params["end_date"]),
        )

    monkeypatch.setattr(service, "request_json", request)
    data = await service.get_weather_by_date(
        10, 20, now - timedelta(days=8), now + timedelta(days=2)
    )
    assert [x[0] for x in calls] == [service.ARCHIVE_URL, service.WEATHER_URL]
    assert len(data["daily"]["time"]) == 11
    assert len(set(data["daily"]["time"])) == 11
    assert len(data["provider_responses"]) == 2


def test_missing_values_preserved_and_invalid_arrays_rejected():
    start = date(2026, 1, 1)
    data = daily(start, start + timedelta(days=1))
    data["daily"]["temperature_2m_max"][0] = None
    assert service.validate_daily(data)["daily"]["temperature_2m_max"][0] is None
    data["daily"]["sunrise"] = []
    with pytest.raises(HTTPException):
        service.validate_daily(data)


@pytest.mark.parametrize("status", [429, 500, 400])
async def test_provider_http_errors(monkeypatch, status):
    class Client:
        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            pass

        async def get(self, *args, **kwargs):
            return httpx.Response(
                status, request=httpx.Request("GET", "https://example.com"), json={}
            )

    monkeypatch.setattr(service.httpx, "AsyncClient", lambda **kwargs: Client())
    with pytest.raises(HTTPException) as error:
        await service.request_json(service.WEATHER_URL, {})
    assert error.value.status_code == 502


async def test_timeout(monkeypatch):
    class Client:
        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            pass

        async def get(self, *args, **kwargs):
            raise httpx.ReadTimeout("timeout")

    monkeypatch.setattr(service.httpx, "AsyncClient", lambda **kwargs: Client())
    with pytest.raises(HTTPException) as error:
        await service.request_json(service.WEATHER_URL, {})
    assert error.value.status_code == 504
