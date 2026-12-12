from sqlalchemy import text

from app.database.connection import engine, SessionLocal


def test_database_connection():
    db = SessionLocal()

    try:
        result = db.execute(text("SELECT 1")).scalar()

        assert result == 1

    finally:
        db.close()


def test_database_engine_exists():
    assert engine is not None