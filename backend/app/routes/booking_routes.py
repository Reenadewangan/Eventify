
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError
from datetime import datetime, timezone

from app.database.connection import get_db
from app.core.dependencies import get_current_user
from app.models import Booking, Event, User
from app.schemas.booking import BookingCreate, BookingResponse


router = APIRouter(
    prefix="/bookings",
    tags=["Bookings"]
)


@router.post(
    "/",
    response_model=BookingResponse,
    status_code=status.HTTP_201_CREATED
)
def book_tickets(
    booking_data: BookingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # 1. Lock the event row to prevent concurrent overbooking
    event = (
        db.query(Event)
        .filter(Event.id == booking_data.event_id)
        .with_for_update()
        .first()
    )

    # 2. Check whether event exists
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )

    # 3. Check whether event has already passed
    # Normalize event date to UTC
    event_date = event.event_date

    if event_date.tzinfo is None:
        event_date = event_date.replace(tzinfo=timezone.utc)
    else:
        event_date = event_date.astimezone(timezone.utc)

    # Check whether event has already passed
    if event_date <= datetime.now(timezone.utc):
        raise HTTPException(
          status_code=status.HTTP_400_BAD_REQUEST,
          detail="Cannot book tickets for a past event"
       )
    # 4. Check ticket availability
    if booking_data.tickets > event.available_tickets:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Only {event.available_tickets} tickets available"
        )

    # 5. Calculate total price
    total_price = event.ticket_price * booking_data.tickets

    # 6. Create booking
    new_booking = Booking(
        user_id=current_user.id,
        event_id=event.id,
        tickets=booking_data.tickets,
        total_price=total_price,
        status="confirmed"
    )

    # 7. Reduce available tickets
    event.available_tickets -= booking_data.tickets

    try:
        db.add(new_booking)
        db.commit()
        db.refresh(new_booking)

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Booking failed. Please try again."
        )

    return new_booking
# Get bookings of the currently logged-in user
@router.get("/my-bookings", response_model=list[BookingResponse])
def get_my_bookings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    bookings = (
        db.query(Booking)
        .filter(Booking.user_id == current_user.id)
        .order_by(Booking.booked_at.desc())
        .all()
    )

    return bookings
# Cancel a booking
@router.delete("/{booking_id}")
def cancel_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        # Find the booking
        booking = (
            db.query(Booking)
            .filter(Booking.id == booking_id)
            .with_for_update()
            .first()
        )

        if not booking:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Booking not found"
            )

        # Verify booking ownership
        if booking.user_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You are not allowed to cancel this booking"
            )

        # Check booking status
        if booking.status != "confirmed":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Booking is already cancelled"
            )

        # Lock the event row
        event = (
            db.query(Event)
            .filter(Event.id == booking.event_id)
            .with_for_update()
            .first()
        )

        if not event:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Event not found"
            )

        # Cancel booking
        booking.status = "cancelled"

        # Restore ticket availability
        event.available_tickets += booking.tickets

        db.commit()

        return {
            "message": "Booking cancelled successfully",
            "booking_id": booking.id,
            "restored_tickets": booking.tickets,
            "available_tickets": event.available_tickets
        }

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Cancellation failed. Please try again."
        )