from datetime import date, datetime
from sqlmodel import Field, SQLModel


class StudySession(SQLModel, table=True):
    __tablename__ = "study_sessions"

    id: int | None = Field(default=None, primary_key=True)
    subject: str
    topic: str | None = None
    started_at: datetime
    ended_at: datetime | None = None
    notes: str | None = None
    energy: int | None = None

class StudySessionStart(SQLModel):
    subject: str
    topic: str | None = Field(default=None)
    energy: int = Field(ge=1, le=5)


class StudySessionStop(SQLModel):
    notes: str | None = None


class SubjectTotal(SQLModel):
    subject: str
    seconds: int


class DailyStats(SQLModel):
    day: date
    total_seconds: int
    by_subject: list[SubjectTotal]


class StudySessionUpdate(SQLModel):
    subject: str | None = None
    topic: str | None = None
    notes: str | None = None

class Profile(SQLModel, table=True):
    __tablename__ = "profile"

    id: int | None = Field(default=None, primary_key=True)
    name: str = "Estudiante"
    weekly_goal_hours: int = 20
    photo_path: str | None = None

class ProfileUpdate(SQLModel):
    name: str | None = Field(default=None, min_length=1, max_length=60)
    weekly_goal_hours: int | None = Field(default=None, ge=1, le=168)


class Mission(SQLModel, table=True):
    __tablename__ = "missions"

    id: int | None = Field(default=None, primary_key=True)
    title: str
    subject: str | None = None
    completed_at: datetime | None = None


class MissionCreate(SQLModel):
    title: str = Field(min_length=1, max_length=120)
    subject: str | None = None


class MissionUpdate(SQLModel):
    completed: bool | None = None