from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models.weather_record import WeatherRecord
from schemas.weather_record import (
    WeatherRecordCreate,
    WeatherRecordResponse,
    WeatherRecordUpdate,
)
from services.weather_service import get_coordinates, get_weather_by_date
import csv
import io
from fastapi.responses import Response

router = APIRouter(prefix="/api/records", tags=["Weather Records"])


@router.get("/export")
def export_records(format: str = "json", db: Session = Depends(get_db)):
    rows = db.query(WeatherRecord).order_by(WeatherRecord.id).all()
    if format == "json":
        import json

        content = json.dumps(
            [
                WeatherRecordResponse.model_validate(r).model_dump(mode="json")
                for r in rows
            ],
            indent=2,
        )
        return Response(
            content,
            media_type="application/json",
            headers={
                "Content-Disposition": 'attachment; filename="weatherwise-records.json"'
            },
        )
    if format != "csv":
        raise HTTPException(422, "Export format must be csv or json")
    output = io.StringIO(newline="")
    writer = csv.writer(output)
    fields = [
        "temperature_2m_min",
        "temperature_2m_max",
        "precipitation_sum",
        "weather_code",
        "sunrise",
        "sunset",
        "wind_speed_10m_max",
    ]
    writer.writerow(
        [
            "record_id",
            "location",
            "country",
            "latitude",
            "longitude",
            "date",
            "timezone",
            *fields,
        ]
    )

    def safe(value):
        return (
            "'" + value
            if isinstance(value, str)
            and value.lstrip().startswith(("=", "+", "-", "@"))
            else value
        )

    for row in rows:
        daily = row.weather_data["daily"]
        for i, day in enumerate(daily["time"]):
            writer.writerow(
                [
                    row.id,
                    safe(row.location),
                    safe(row.country),
                    row.latitude,
                    row.longitude,
                    day,
                    row.weather_data.get("timezone"),
                    *[daily[k][i] for k in fields],
                ]
            )
    return Response(
        "\ufeff" + output.getvalue(),
        media_type="text/csv",
        headers={
            "Content-Disposition": 'attachment; filename="weatherwise-records.csv"'
        },
    )


def _apply_location(record: WeatherRecord, location: dict, request, weather: dict):
    record.location = location["name"]
    record.country = location["country"]
    record.latitude = location["latitude"]
    record.longitude = location["longitude"]
    record.start_date = request.start_date
    record.end_date = request.end_date
    record.weather_data = weather
    record.request_data = request.model_dump(mode="json")


def _commit(db: Session, record: WeatherRecord) -> WeatherRecord:
    try:
        db.add(record)
        db.commit()
        db.refresh(record)
    except Exception:
        db.rollback()
        raise
    return record


@router.post("/", response_model=WeatherRecordResponse, status_code=201)
async def create_record(
    request: WeatherRecordCreate,
    db: Session = Depends(get_db),
):
    location = await get_coordinates(request.location, request.location_id)
    weather = await get_weather_by_date(
        location["latitude"],
        location["longitude"],
        request.start_date,
        request.end_date,
    )
    record = WeatherRecord()
    _apply_location(record, location, request, weather)
    return _commit(db, record)


@router.get("/", response_model=list[WeatherRecordResponse])
def get_records(db: Session = Depends(get_db)):
    return db.query(WeatherRecord).order_by(WeatherRecord.created_at.desc()).all()


@router.get("/{record_id}", response_model=WeatherRecordResponse)
def get_record(record_id: int, db: Session = Depends(get_db)):
    record = db.get(WeatherRecord, record_id)
    if record is None:
        raise HTTPException(status_code=404, detail="Record not found")
    return record


@router.put("/{record_id}", response_model=WeatherRecordResponse)
async def update_record(
    record_id: int,
    request: WeatherRecordUpdate,
    db: Session = Depends(get_db),
):
    record = db.get(WeatherRecord, record_id)
    if record is None:
        raise HTTPException(status_code=404, detail="Record not found")

    location = await get_coordinates(request.location, request.location_id)
    weather = await get_weather_by_date(
        location["latitude"],
        location["longitude"],
        request.start_date,
        request.end_date,
    )
    _apply_location(record, location, request, weather)
    return _commit(db, record)


@router.delete("/{record_id}")
def delete_record(record_id: int, db: Session = Depends(get_db)):
    record = db.get(WeatherRecord, record_id)
    if record is None:
        raise HTTPException(status_code=404, detail="Record not found")

    try:
        db.delete(record)
        db.commit()
    except Exception:
        db.rollback()
        raise
    return {"message": "Record deleted successfully"}
