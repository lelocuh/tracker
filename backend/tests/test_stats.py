from datetime import datetime, timedelta, timezone

from fastapi.testclient import TestClient
from sqlmodel import Session

from models import StudySession
from stats import LOCAL_TZ, daily_stats, session_seconds


def test_session_seconds_finished():
    start = datetime(2026, 12, 7, 20, 0, tzinfo=timezone.utc)
    study_session = StudySession(subject="ciberseguridad", started_at=start, ended_at=start + timedelta(minutes=25))

    assert session_seconds(study_session, now=start) == 1500


def test_session_seconds_running():
    start = datetime(2026, 12, 7, 20, 0, tzinfo=timezone.utc)
    study_session = StudySession(subject="ciberseguridad", started_at=start)

    now = start + timedelta(minutes=10)

    assert session_seconds(study_session, now=now) == 600


def test_daily_stats_groups_by_subject(db: Session):
    day = datetime(2026, 12, 7, tzinfo=LOCAL_TZ)
    db.add(StudySession(subject="ciberseguridad", started_at=day.replace(hour=8), ended_at=day.replace(hour=9)))
    db.add(StudySession(subject="inteligencia artificial", started_at=day.replace(hour=10), ended_at=day.replace(hour=10, minute=30)))
    db.add(StudySession(subject="ciberseguridad", started_at=day.replace(hour=15), ended_at=day.replace(hour=15, minute=30)))
    db.commit()

    stats = daily_stats(db, day.date())

    assert stats.total_seconds == 2 * 3600
    assert stats.by_subject[0].subject == "ciberseguridad"
    assert stats.by_subject[0].seconds == 5400
    assert stats.by_subject[1].subject == "inteligencia artificial"
    assert stats.by_subject[1].seconds == 1800


def test_daily_stats_uses_bogota_day(db: Session):
    # 11 p. m. del 7 de diciembre en Bogotá = 4 a. m. del 8 en UTC
    late_night = datetime(2026, 12, 7, 23, 0, tzinfo=LOCAL_TZ)
    db.add(StudySession(subject="ciberseguridad", started_at=late_night, ended_at=late_night + timedelta(minutes=30)))
    db.commit()

    stats = daily_stats(db, late_night.date())

    assert stats.total_seconds == 1800

def test_stats_range_returns_one_entry_per_day(client: TestClient):
    response = client.get("/stats/range", params={"start": "2026-12-01", "end": "2026-12-07"})
    assert response.status_code == 200
    assert len(response.json()) == 7