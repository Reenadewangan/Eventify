
from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class EventCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=200)
    description: str | None = None
    location: str = Field(..., min_length=2, max_length=255)
    event_date: datetime


class EventUpdate(BaseModel):
    title: str | None = Field(None, min_length=3, max_length=200)
    description: str | None = None
    location: str | None = Field(None, min_length=2, max_length=255)
    event_date: datetime | None = None


class EventResponse(BaseModel):
    id: int
    title: str
    description: str | None
    location: str
    event_date: datetime
    created_by: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
