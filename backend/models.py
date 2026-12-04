from datetime import datetime
from sqlmodel import Field, SQLModel


class StudySession(SQLModel, table=True):


    id: int | None= Field(default=None, primary_key=True)
    subject: str
    topic: str | None = Field(default=None)
    start_time: datetime
    end_time: datetime | None = Field(default=None)
    duration: int  # Duration in minutes
    notes: str | None = Field(default=None)

class StudySessionStart(SQLModel):
    subject: str
    topic: str | None = Field(default=None)


class StudySessionStop(SQLModel):
    notes: str | None = None