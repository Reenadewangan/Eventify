
from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime
from decimal import Decimal


class BookingCreate(BaseModel):
    event_id: int
    tickets: int = Field(gt=0)


class BookingResponse(BaseModel):
    id: int
    user_id: int
    event_id: int
    tickets: int
    total_price: Decimal
    status: str
    booked_at: datetime

    model_config = ConfigDict(from_attributes=True)
