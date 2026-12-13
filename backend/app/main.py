
from fastapi import FastAPI

from app.database.connection import Base, engine
from app.models import User, Event
from app.routes.auth import router as auth_router
from app.routes.event_routes import router as event_router
from app.models import User, Event, Booking
from app.routes.booking_routes import router as booking_router
app = FastAPI(
    title="Eventify",
    description="Event Ticket Booking System",
    version="1.0.0"
)

# Create database tables
Base.metadata.create_all(bind=engine)

# Register routers
app.include_router(auth_router)
app.include_router(event_router)
app.include_router(booking_router)

@app.get("/")
def root():
    return {"message": "Welcome to Eventify API"}
