
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Numeric
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from app.database.connection import Base


class Event(Base):
    __tablename__ = "events"

    id = Column(Integer, primary_key=True, index=True)

    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    location = Column(String(255), nullable=False)

    event_date = Column(DateTime(timezone=True), nullable=False)

    total_tickets = Column(Integer, nullable=False)
    available_tickets = Column(Integer, nullable=False)

    ticket_price = Column(Numeric(10, 2), nullable=False)

    created_by = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )
    category = Column(
    String(100),
    nullable=False,
    default="Other"
    ) 
    organizer = relationship("User", backref="events")

    bookings = relationship("Booking", back_populates="event")
