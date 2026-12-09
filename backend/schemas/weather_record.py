from datetime import date, datetime
from pydantic import BaseModel, ConfigDict, Field, model_validator
from services.weather_service import validate_range


class WeatherRecordCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    location: str = Field(min_length=2, max_length=100)
    location_id: int | None = None
    start_date: date
    end_date: date

    @model_validator(mode="after")
    def validate_dates(self):
        validate_range(self.start_date, self.end_date)
        return self


class WeatherRecordUpdate(WeatherRecordCreate):
    pass


class WeatherRecordResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    location: str
    country: str | None = None
    latitude: float
    longitude: float
    start_date: date
    end_date: date
    request_data: dict
    weather_data: dict
    created_at: datetime
    updated_at: datetime
