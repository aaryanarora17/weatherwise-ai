import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from config import settings
from database import Base, engine
from routers import weather, records, ai


@asynccontextmanager
async def lifespan(app):
    try:
        Base.metadata.create_all(engine)
    except SQLAlchemyError:
        logging.warning(
            "Database unavailable. Start PostgreSQL and restart the backend to enable saved records."
        )
    yield


app = FastAPI(title="WeatherWise AI", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins.split(","),
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Content-Type"],
)
app.include_router(weather.router)
app.include_router(records.router)
app.include_router(ai.router)


@app.exception_handler(SQLAlchemyError)
async def database_error(request, exc):
    return JSONResponse(
        status_code=503,
        content={
            "detail": "Saved records are unavailable. Check PostgreSQL and restart the backend."
        },
    )


@app.get("/health")
def health():
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        database = "connected"
    except SQLAlchemyError:
        database = "unavailable"
    return {
        "status": "ok" if database == "connected" else "degraded",
        "database": database,
        "ai_enabled": bool(settings.gemini_api_key),
    }
