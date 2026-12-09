from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from sqlalchemy.engine import make_url
from sqlalchemy.pool import NullPool
from config import settings

# Hosted PostgreSQL providers commonly supply URLs without a driver name.
database_url = make_url(settings.database_url)
if database_url.drivername in {"postgres", "postgresql"}:
    database_url = database_url.set(drivername="postgresql+psycopg")
engine = create_engine(
    database_url,
    pool_pre_ping=True,
    poolclass=NullPool,
    connect_args={"connect_timeout": 5, "prepare_threshold": None},
)
SessionLocal = sessionmaker(bind=engine, autoflush=False)
Base = declarative_base()


def get_db():
    with SessionLocal() as session:
        try:
            yield session
        except Exception:
            session.rollback()
            raise
