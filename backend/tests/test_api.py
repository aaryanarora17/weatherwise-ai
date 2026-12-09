import os
import uuid
import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from database import Base, get_db
from main import app
from routers import records
from config import settings


@pytest.fixture
def client():
    return TestClient(app)


def test_validation_and_ai_without_key(client, monkeypatch):
    monkeypatch.setattr(settings, "gemini_api_key", "")
    assert client.get("/api/weather?latitude=100&longitude=10").status_code == 422
    assert (
        client.post(
            "/api/records/",
            json={
                "location": "  ",
                "start_date": "2026-01-01",
                "end_date": "2026-01-02",
            },
        ).status_code
        == 422
    )
    response = client.post(
        "/api/ai",
        json={
            "location": "London",
            "start_date": "2026-01-01",
            "end_date": "2026-01-02",
        },
    )
    assert response.status_code == 200
    assert response.json()["available"] is False


def test_cors(client):
    response = client.options(
        "/api/records/",
        headers={
            "Origin": "http://localhost:3000",
            "Access-Control-Request-Method": "POST",
        },
    )
    assert response.headers["access-control-allow-origin"] == "http://localhost:3000"
    assert (
        "access-control-allow-origin"
        not in client.options(
            "/api/records/",
            headers={
                "Origin": "https://untrusted.example",
                "Access-Control-Request-Method": "POST",
            },
        ).headers
    )


@pytest.fixture
def postgres(monkeypatch):
    url = os.getenv("TEST_DATABASE_URL")
    if not url:
        pytest.skip("Set TEST_DATABASE_URL to run PostgreSQL integration tests")
    admin = create_engine(url)
    schema = "test_" + uuid.uuid4().hex
    with admin.begin() as conn:
        conn.execute(text(f'CREATE SCHEMA "{schema}"'))
    engine = create_engine(url, connect_args={"options": f"-csearch_path={schema}"})
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine)

    def override():
        with Session() as db:
            yield db

    app.dependency_overrides[get_db] = override
    yield Session, engine
    app.dependency_overrides.clear()
    engine.dispose()
    with admin.begin() as conn:
        conn.execute(text(f'DROP SCHEMA "{schema}" CASCADE'))
    admin.dispose()


def test_crud_export_and_failed_update_atomicity(client, postgres, monkeypatch):
    Session, engine = postgres

    async def location(query, location_id=None):
        return {
            "name": "=Test city",
            "country": "Test",
            "latitude": 10,
            "longitude": 20,
        }

    async def weather(*args):
        return {
            "daily": {
                "time": ["2026-01-01"],
                "temperature_2m_min": [1],
                "temperature_2m_max": [9],
                "precipitation_sum": [0],
                "weather_code": [0],
                "sunrise": ["2026-01-01T07:00"],
                "sunset": ["2026-01-01T17:00"],
                "wind_speed_10m_max": [10],
            },
            "timezone": "UTC",
            "provider_responses": [{"test_fixture": True}],
        }

    monkeypatch.setattr(records, "get_coordinates", location)
    monkeypatch.setattr(records, "get_weather_by_date", weather)
    payload = {
        "location": "Test city",
        "start_date": "2026-01-01",
        "end_date": "2026-01-01",
    }
    response = client.post("/api/records/", json=payload)
    assert response.status_code == 201, response.text
    saved = response.json()
    ident = saved["id"]
    assert saved["request_data"] == {**payload, "location_id": None}
    engine.dispose()  # New DB connections must still see persisted data.
    assert client.get(f"/api/records/{ident}").json()["id"] == ident
    assert len(client.get("/api/records/").json()) == 1
    assert client.get("/api/records/export?format=json").json()[0]["weather_data"][
        "provider_responses"
    ]
    csv = client.get("/api/records/export?format=csv")
    assert "'=Test city" in csv.text
    assert client.get("/api/records/export?format=xml").status_code == 422
    assert (
        client.put(
            f"/api/records/{ident}", json={**payload, "location": "Updated"}
        ).status_code
        == 200
    )

    async def failure(*args):
        raise HTTPException(502, "Provider unavailable")

    monkeypatch.setattr(records, "get_weather_by_date", failure)
    assert (
        client.put(
            f"/api/records/{ident}", json={**payload, "location": "Failed"}
        ).status_code
        == 502
    )
    assert (
        client.get(f"/api/records/{ident}").json()["request_data"]["location"]
        == "Updated"
    )
    assert client.delete(f"/api/records/{ident}").status_code == 200
    assert client.get(f"/api/records/{ident}").status_code == 404
    assert client.delete(f"/api/records/{ident}").status_code == 404
