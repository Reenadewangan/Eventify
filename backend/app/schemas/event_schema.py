
from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel, ConfigDict, Field


class EventCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=200)
    description: str | None = None
    location: str = Field(..., min_length=2, max_length=255)
    category: str = Field(..., min_length=2, max_length=100)
    event_date: datetime

    total_tickets: int = Field(..., gt=0)
    ticket_price: Decimal = Field(
        ..., ge=0, max_digits=10, decimal_places=2
    )


class EventUpdate(BaseModel):
    title: str | None = Field(None, min_length=3, max_length=200)
    description: str | None = None
    location: str | None = Field(None, min_length=2, max_length=255)
    category: str | None = Field(None, min_length=2, max_length=100)
    event_date: datetime | None = None

    total_tickets: int | None = Field(None, gt=0)
    ticket_price: Decimal | None = Field(
        None, ge=0, max_digits=10, decimal_places=2
    )


class EventResponse(BaseModel):
    id: int
    title: str
    description: str | None
    location: str
    category: str
    event_date: datetime

    total_tickets: int
    available_tickets: int
    ticket_price: Decimal

    created_by: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AddSeatsRequest(BaseModel):
    seats: int = Field(gt=0)
