from fastapi import APIRouter, Query
from schemas.weather_record import WeatherRecordCreate
from services.weather_service import (
    search_locations,
    get_coordinates,
    get_weather,
    get_weather_by_date,
    limits,
)

router = APIRouter(prefix="/api", tags=["Weather"])


@router.get("/locations")
async def locations(q: str = Query(min_length=2, max_length=100)):
    return await search_locations(q)


@router.get("/limits")
def date_limits():
    return limits()


@router.get("/weather")
async def weather(
    latitude: float = Query(ge=-90, le=90), longitude: float = Query(ge=-180, le=180)
):
    return await get_weather(latitude, longitude)


@router.post("/planner")
async def planner(request: WeatherRecordCreate):
    location = await get_coordinates(request.location, request.location_id)
    data = await get_weather_by_date(
        location["latitude"],
        location["longitude"],
        request.start_date,
        request.end_date,
    )
    return {"location": location, "weather_data": data}
