from datetime import date, datetime, timezone, timedelta
from models import DailyStats, StudySession, StudySessionStart, StudySessionStop, StudySessionUpdate
from stats import LOCAL_TZ, daily_stats

from fastapi import Depends, FastAPI, HTTPException
from sqlmodel import Session, select

from databases import create_db_and_tables, get_session
from models import StudySession, StudySessionStart, StudySessionStop

from fastapi.middleware.cors import CORSMiddleware
create_db_and_tables()

app = FastAPI(title ="Life tracker")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/greeting/{name}")
def greeting(name = "Samuel"):
    return {"message": f"Hello {name}! study hard for your big dreams."}

def get_active_session(db: Session) -> StudySession | None:
    statement = select(StudySession).where(StudySession.ended_at == None)  # noqa: E711
    return db.exec(statement).first()


@app.get("/sessions/active")
def read_active_session(db: Session = Depends(get_session)) -> StudySession:
    active = get_active_session(db)
    if active is None:
        raise HTTPException(status_code=404, detail="No active session")
    return active


@app.post("/sessions/start", status_code=201)
def start_session(
    data: StudySessionStart, db: Session = Depends(get_session)
) -> StudySession:
    if get_active_session(db) is not None:
        raise HTTPException(status_code=409, detail="There is already an active session")

    new_session = StudySession(
        subject=data.subject,
        topic=data.topic,
        energy=data.energy,
        started_at=datetime.now(timezone.utc),
    )
    db.add(new_session)
    db.commit()
    db.refresh(new_session)
    return new_session



@app.post("/sessions/stop")
def stop_session(
    data: StudySessionStop, db: Session = Depends(get_session)
) -> StudySession:
    active = get_active_session(db)
    if active is None:
        raise HTTPException(status_code=404, detail="No active session")

    active.ended_at = datetime.now(timezone.utc) 
    if data.notes is not None:
        active.notes = data.notes

    db.add(active)
    db.commit()
    db.refresh(active)
    return active

@app.get("/sessions")
def list_sessions(db: Session = Depends(get_session)) -> list[StudySession]:
    statement = select(StudySession).order_by(StudySession.started_at.desc())
    return list(db.exec(statement).all())

@app.get("/sessions/{session_id}")
def get_session_by_id(session_id: int, db: Session = Depends(get_session)) -> StudySession:
    study_session = db.get(StudySession, session_id)
    if study_session is None:
        raise HTTPException(status_code=404, detail="Session not found")
    return study_session

@app.get("/stats/today")
def stats_today(db: Session = Depends(get_session)) -> DailyStats:
    return daily_stats(db, datetime.now(LOCAL_TZ).date())


@app.get("/stats/week")
def stats_week(db: Session = Depends(get_session)) -> list[DailyStats]:
    today = datetime.now(LOCAL_TZ).date()
    monday = today - timedelta(days=today.weekday())
    return [daily_stats(db, monday + timedelta(days=i)) for i in range(7)]

@app.get("/stats/range")
def stats_range(
    start: date, end: date, db: Session = Depends(get_session)
) -> list[DailyStats]:
    if end < start:
        raise HTTPException(status_code=422, detail="end must be on or after start")
    if (end - start).days > 366:
        raise HTTPException(status_code=422, detail="range must be 366 days or less")
    return [daily_stats(db, start + timedelta(days=i)) for i in range((end - start).days + 1)]

@app.patch("/sessions/{session_id}")
def update_session(
    session_id: int, data: StudySessionUpdate, db: Session = Depends(get_session)
) -> StudySession:
    study_session = db.get(StudySession, session_id)
    if study_session is None:
        raise HTTPException(status_code=404, detail="Session not found")

    changes = data.model_dump(exclude_unset=True)
    for field, value in changes.items():
        setattr(study_session, field, value)

    db.add(study_session)
    db.commit()
    db.refresh(study_session)
    return study_session


@app.delete("/sessions/{session_id}", status_code=204)
def delete_session(session_id: int, db: Session = Depends(get_session)) -> None:
    study_session = db.get(StudySession, session_id)
    if study_session is None:
        raise HTTPException(status_code=404, detail="Session not found")

    db.delete(study_session)
    db.commit()