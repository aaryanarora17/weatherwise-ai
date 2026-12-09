import httpx
import pytest
from fastapi.testclient import TestClient
from main import app
from routers import ai
from config import settings


@pytest.mark.parametrize("failure", [False, True])
def test_ai_uses_server_evidence_and_handles_failure(monkeypatch, failure):
    monkeypatch.setattr(settings, "gemini_api_key", "test-key-not-a-secret")

    async def location(*args):
        return {"name": "Test", "latitude": 1, "longitude": 2}

    async def weather(*args):
        return {
            "daily": {"time": ["2026-01-01"], "temperature_2m_max": [12]},
            "daily_units": {"temperature_2m_max": "°C"},
            "timezone": "UTC",
            "retrieved_at": "2026-01-01T00:00:00Z",
        }

    monkeypatch.setattr(ai, "get_coordinates", location)
    monkeypatch.setattr(ai, "get_weather_by_date", weather)

    class Client:
        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            pass

        async def post(self, url, headers, json):
            assert headers["x-goog-api-key"] == "test-key-not-a-secret"
            assert "12" in json["contents"][0]["parts"][0]["text"]
            assert "ONLY" in json["systemInstruction"]["parts"][0]["text"]
            if failure:
                raise httpx.ReadTimeout("timeout")
            return httpx.Response(
                200,
                request=httpx.Request("POST", url),
                json={
                    "candidates": [
                        {
                            "content": {
                                "parts": [{"text": "Test response grounded in 12°C."}]
                            }
                        }
                    ]
                },
            )

    monkeypatch.setattr(ai.httpx, "AsyncClient", lambda **kwargs: Client())
    with TestClient(app) as client:
        result = client.post(
            "/api/ai",
            json={
                "location": "Test",
                "start_date": "2026-01-01",
                "end_date": "2026-01-01",
                "question": "What should I wear?",
            },
        )
    assert result.status_code == (502 if failure else 200)
    assert "test-key-not-a-secret" not in result.text
    if not failure:
        assert result.json()["evidence"]["daily"]["temperature_2m_max"] == [12]
