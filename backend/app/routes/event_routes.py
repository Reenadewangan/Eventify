
from datetime import datetime, timezone
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.event import Event
from app.models.user import User
from app.schemas.event_schema import (
    EventCreate,
    EventUpdate,
    EventResponse,
    AddSeatsRequest
)
from app.core.dependencies import get_current_admin


router = APIRouter(prefix="/events", tags=["Events"])


# Create event (Admin only)
@router.post(
    "/",
    response_model=EventResponse,
    status_code=status.HTTP_201_CREATED
)
def create_event(
    event_data: EventCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    if event_data.event_date <= datetime.now(timezone.utc):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Event date must be in the future"
        )

    new_event = Event(
        title=event_data.title,
        description=event_data.description,
        location=event_data.location,
        category=event_data.category,
        event_date=event_data.event_date,
        total_tickets=event_data.total_tickets,
        available_tickets=event_data.total_tickets,
        ticket_price=event_data.ticket_price,
        created_by=current_admin.id
    )

    db.add(new_event)
    db.commit()
    db.refresh(new_event)

    return new_event


# Get all events (Public)
@router.get("/", response_model=list[EventResponse])
def get_all_events(db: Session = Depends(get_db)):
    return db.query(Event).all()


# Search events (Public)
@router.get("/search", response_model=list[EventResponse])
def search_events(
    name: str | None = None,
    location: str | None = None,
    category: str | None = None,
    start_date: datetime | None = None,
    end_date: datetime | None = None,
    min_price: Decimal | None = None,
    max_price: Decimal | None = None,
    db: Session = Depends(get_db)
):
    query = db.query(Event)

    # Search by event name
    if name:
        query = query.filter(
            Event.title.ilike(f"%{name}%")
        )

    # Search by location / venue
    if location:
        query = query.filter(
            Event.location.ilike(f"%{location}%")
        )

    # Search by category
    if category:
        query = query.filter(
            Event.category.ilike(f"%{category}%")
        )

    # Validate date range
    if start_date and end_date and start_date > end_date:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Start date cannot be after end date"
        )

    # Filter by start date
    if start_date:
        query = query.filter(
            Event.event_date >= start_date
        )

    # Filter by end date
    if end_date:
        query = query.filter(
            Event.event_date <= end_date
        )

    # Validate minimum price
    if min_price is not None and min_price < 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Minimum price cannot be negative"
        )

    # Validate maximum price
    if max_price is not None and max_price < 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Maximum price cannot be negative"
        )

    # Validate price range
    if (
        min_price is not None
        and max_price is not None
        and min_price > max_price
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Minimum price cannot exceed maximum price"
        )

    # Filter by minimum price
    if min_price is not None:
        query = query.filter(
            Event.ticket_price >= min_price
        )

    # Filter by maximum price
    if max_price is not None:
        query = query.filter(
            Event.ticket_price <= max_price
        )

    return query.order_by(Event.event_date.asc()).all()


# Add seats to event (Admin only)
@router.post(
    "/{event_id}/add-seats",
    response_model=EventResponse
)
def add_event_seats(
    event_id: int,
    seat_data: AddSeatsRequest,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    event = (
        db.query(Event)
        .filter(Event.id == event_id)
        .with_for_update()
        .first()
    )

    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )

    event.total_tickets += seat_data.seats
    event.available_tickets += seat_data.seats

    db.commit()
    db.refresh(event)

    return event


# Get event by ID (Public)
@router.get("/{event_id}", response_model=EventResponse)
def get_event(
    event_id: int,
    db: Session = Depends(get_db)
):
    event = (
        db.query(Event)
        .filter(Event.id == event_id)
        .first()
    )

    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )

    return event


# Update event (Admin only)
@router.put("/{event_id}", response_model=EventResponse)
def update_event(
    event_id: int,
    event_data: EventUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    event = (
        db.query(Event)
        .filter(Event.id == event_id)
        .with_for_update()
        .first()
    )

    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )

    update_data = event_data.model_dump(exclude_unset=True)

    # Do not allow capacity to be reduced below tickets already booked.
    if "total_tickets" in update_data:
        booked_tickets = (
            event.total_tickets - event.available_tickets
        )

        if update_data["total_tickets"] < booked_tickets:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Total tickets cannot be less than tickets already booked"
            )

        event.total_tickets = update_data["total_tickets"]
        event.available_tickets = (
            update_data["total_tickets"] - booked_tickets
        )

    # Validate event date
    if "event_date" in update_data:
        if update_data["event_date"] <= datetime.now(timezone.utc):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Event date must be in the future"
            )

        event.event_date = update_data["event_date"]

    if "ticket_price" in update_data:
        event.ticket_price = update_data["ticket_price"]

    # Update remaining event details
    for key in (
        "title",
        "description",
        "location",
        "category"
    ):
        if key in update_data:
            setattr(event, key, update_data[key])

    db.commit()
    db.refresh(event)

    return event


# Delete event (Admin only)
@router.delete("/{event_id}")
def delete_event(
    event_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    event = (
        db.query(Event)
        .filter(Event.id == event_id)
        .first()
    )

    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )

    if event.total_tickets != event.available_tickets:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete an event with existing bookings"
        )

    db.delete(event)
    db.commit()

    return {
        "message": "Event deleted successfully"
    }
