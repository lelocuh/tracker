from datetime import date, datetime, timezone, timedelta
from models import DailyStats, Profile, ProfileUpdate, StudySession, StudySessionStart, StudySessionStop, StudySessionUpdate
from stats import LOCAL_TZ, daily_stats, session_seconds

from fastapi import Depends, FastAPI, HTTPException
from sqlmodel import Session, select

from databases import get_session
from models import StudySession, StudySessionStart, StudySessionStop

from fastapi.middleware.cors import CORSMiddleware

from pathlib import Path
from fastapi import File, UploadFile
from fastapi.staticfiles import StaticFiles

from levels import hours_needed_for_level, level_for_hours
from models import Mission, MissionCreate, MissionUpdate
import os
app = FastAPI(title ="Life tracker")
ALLOWED_ORIGINS = os.getenv(
    "ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

ALLOWED_PHOTO_TYPES = {"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp"}
MAX_PHOTO_BYTES = 2 * 1024 * 1024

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


def get_or_create_profile(db: Session) -> Profile:
    profile = db.exec(select(Profile)).first()
    if profile is None:
        profile = Profile()
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return profile


@app.get("/profile")
def read_profile(db: Session = Depends(get_session)) -> Profile:
    return get_or_create_profile(db)


@app.patch("/profile")
def update_profile(data: ProfileUpdate, db: Session = Depends(get_session)) -> Profile:
    profile = get_or_create_profile(db)
    changes = data.model_dump(exclude_unset=True)

    for field in ("name", "weekly_goal_hours"):
        if field in changes and changes[field] is None:
            raise HTTPException(status_code=422, detail=f"{field} cannot be null")

    for field, value in changes.items():
        setattr(profile, field, value)

    db.add(profile)
    db.commit()
    db.refresh(profile)
    return profile

def detect_image_type(content: bytes) -> str | None:
    if content.startswith(b"\xff\xd8\xff"):
        return ".jpg"
    if content.startswith(b"\x89PNG\r\n\x1a\n"):
        return ".png"
    if content[:4] == b"RIFF" and content[8:12] == b"WEBP":
        return ".webp"
    return None


@app.post("/profile/photo")
def upload_photo(file: UploadFile = File(...), db: Session = Depends(get_session)) -> Profile:
    content = file.file.read(MAX_PHOTO_BYTES + 1)
    if len(content) > MAX_PHOTO_BYTES:
        raise HTTPException(status_code=422, detail="Image must be 2 MB or smaller")

    extension = detect_image_type(content)
    if extension is None:
        raise HTTPException(status_code=422, detail="Only JPG, PNG or WEBP images are allowed")

    for old_photo in UPLOAD_DIR.glob("profile.*"):
        old_photo.unlink()
    filename = f"profile{extension}"
    (UPLOAD_DIR / filename).write_bytes(content)

    profile = get_or_create_profile(db)
    profile.photo_path = f"/uploads/{filename}"
    db.add(profile)
    db.commit()
    db.refresh(profile)
    return profile

@app.get("/stats/level")
def stats_level(db: Session = Depends(get_session)) -> dict:
    now = datetime.now(timezone.utc)
    sessions = db.exec(select(StudySession)).all()
    total_hours = sum(session_seconds(s, now) for s in sessions) / 3600

    level = level_for_hours(total_hours)
    current_start = hours_needed_for_level(level)
    next_start = hours_needed_for_level(level + 1)
    progress = (total_hours - current_start) / (next_start - current_start)

    return {
        "level": level,
        "total_hours": round(total_hours, 2),
        "next_level_at": next_start,
        "progress": round(progress, 3),
    }

@app.get("/missions")
def list_missions(db: Session = Depends(get_session)) -> list[Mission]:
    return list(db.exec(select(Mission).order_by(Mission.id)).all())


@app.post("/missions", status_code=201)
def create_mission(data: MissionCreate, db: Session = Depends(get_session)) -> Mission:
    mission = Mission(title=data.title, subject=data.subject)
    db.add(mission)
    db.commit()
    db.refresh(mission)
    return mission


@app.patch("/missions/{mission_id}")
def update_mission(
    mission_id: int, data: MissionUpdate, db: Session = Depends(get_session)
) -> Mission:
    mission = db.get(Mission, mission_id)
    if mission is None:
        raise HTTPException(status_code=404, detail="Mission not found")

    if data.completed is True and mission.completed_at is None:
        mission.completed_at = datetime.now(timezone.utc)
    if data.completed is False:
        mission.completed_at = None

    db.add(mission)
    db.commit()
    db.refresh(mission)
    return mission