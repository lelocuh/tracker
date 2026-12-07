from collections import defaultdict
from datetime import date, datetime, time, timedelta, timezone
from zoneinfo import ZoneInfo

from sqlmodel import Session, select

from models import DailyStats, StudySession, SubjectTotal

LOCAL_TZ = ZoneInfo("America/Bogota")



def session_seconds(study_session: StudySession, now: datetime) -> int:
    end = study_session.ended_at or now
    return int((end - study_session.started_at).total_seconds())


def sessions_between(db: Session, start: datetime, end: datetime) -> list[StudySession]:
    statement = select(StudySession).where(
        StudySession.started_at >= start,
        StudySession.started_at < end,
    )
    return list(db.exec(statement).all())


def daily_stats(db: Session, day: date) -> DailyStats:
    start = datetime.combine(day, time.min, tzinfo=LOCAL_TZ)
    end = start + timedelta(days=1)
    now = datetime.now(timezone.utc)

    totals: dict[str, int] = defaultdict(int)
    for study_session in sessions_between(db, start, end):
        totals[study_session.subject] += session_seconds(study_session, now)

    by_subject = [
        SubjectTotal(subject=subject, seconds=seconds)
        for subject, seconds in sorted(totals.items(), key=lambda item: item[1], reverse=True)
    ]

    return DailyStats(day=day, total_seconds=sum(totals.values()), by_subject=by_subject)