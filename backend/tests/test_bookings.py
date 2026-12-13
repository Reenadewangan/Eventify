
from datetime import datetime, timedelta, timezone
from decimal import Decimal

from tests.conftest import TestingSessionLocal
from app.models.user import User


PASSWORD = "SecurePass123!"


def create_account(client, email, role="user"):
    # Register account
    response = client.post(
        "/api/auth/register",
        json={
            "name": email.split("@")[0],
            "email": email,
            "password": PASSWORD
        }
    )
    assert response.status_code == 201

    # Promote account to admin when required
    if role == "admin":
        db = TestingSessionLocal()
        try:
            user = db.query(User).filter(
                User.email == email
            ).first()

            user.role = "admin"
            db.commit()
        finally:
            db.close()

    # Login
    response = client.post(
        "/api/auth/login",
        data={
            "username": email,
            "password": PASSWORD
        }
    )

    assert response.status_code == 200

    token = response.json()["access_token"]

    return {
        "Authorization": f"Bearer {token}"
    }


def create_event(client, admin_headers, total_tickets=10):
    response = client.post(
        "/events/",
        headers=admin_headers,
        json={
            "title": "Test Concert",
            "description": "Testing Eventify booking",
            "location": "Raipur",
            "category": "Music",
            "event_date": (
                datetime.now(timezone.utc)
                + timedelta(days=30)
            ).isoformat(),
            "total_tickets": total_tickets,
            "ticket_price": "499.00"
        }
    )

    assert response.status_code == 201

    return response.json()


def book(client, headers, event_id, tickets=1):
    return client.post(
        "/bookings/",
        headers=headers,
        json={
            "event_id": event_id,
            "tickets": tickets
        }
    )


def test_booking_success_and_inventory_reduction(client):
    admin = create_account(client, "admin1@example.com", "admin")
    user = create_account(client, "user1@example.com")

    event = create_event(client, admin)

    response = book(client, user, event["id"], 2)

    assert response.status_code == 201
    assert response.json()["tickets"] == 2
    assert response.json()["status"] == "confirmed"

    event_response = client.get(f"/events/{event['id']}")

    assert event_response.json()["available_tickets"] == 8


def test_booking_multiple_tickets_calculates_total(client):
    admin = create_account(client, "admin2@example.com", "admin")
    user = create_account(client, "user2@example.com")

    event = create_event(client, admin)

    response = book(client, user, event["id"], 2)

    assert response.status_code == 201
    assert Decimal(response.json()["total_price"]) == Decimal("998.00")


def test_booking_more_than_available_rejected(client):
    admin = create_account(client, "admin3@example.com", "admin")
    user = create_account(client, "user3@example.com")

    event = create_event(client, admin, total_tickets=2)

    response = book(client, user, event["id"], 3)

    assert response.status_code == 400

    event_response = client.get(f"/events/{event['id']}")

    assert event_response.json()["available_tickets"] == 2


def test_booking_zero_tickets_rejected(client):
    admin = create_account(client, "admin4@example.com", "admin")
    user = create_account(client, "user4@example.com")

    event = create_event(client, admin)

    response = book(client, user, event["id"], 0)

    assert response.status_code == 422


def test_unauthenticated_booking_rejected(client):
    admin = create_account(client, "admin5@example.com", "admin")

    event = create_event(client, admin)

    response = book(client, {}, event["id"], 1)

    assert response.status_code == 401


def test_user_can_view_only_own_bookings(client):
    admin = create_account(client, "admin6@example.com", "admin")
    user1 = create_account(client, "user6a@example.com")
    user2 = create_account(client, "user6b@example.com")

    event = create_event(client, admin)

    book(client, user1, event["id"], 1)
    book(client, user2, event["id"], 2)

    response = client.get(
        "/bookings/my-bookings",
        headers=user1
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["tickets"] == 1


def test_cancel_booking_restores_seats(client):
    admin = create_account(client, "admin7@example.com", "admin")
    user = create_account(client, "user7@example.com")

    event = create_event(client, admin, total_tickets=10)

    booking_response = book(client, user, event["id"], 3)

    booking_id = booking_response.json()["id"]

    cancel_response = client.delete(
        f"/bookings/{booking_id}",
        headers=user
    )

    assert cancel_response.status_code == 200
    assert cancel_response.json()["restored_tickets"] == 3

    event_response = client.get(f"/events/{event['id']}")

    assert event_response.json()["available_tickets"] == 10

    bookings = client.get(
        "/bookings/my-bookings",
        headers=user
    )

    assert bookings.json()[0]["status"] == "cancelled"


def test_duplicate_cancellation_rejected(client):
    admin = create_account(client, "admin8@example.com", "admin")
    user = create_account(client, "user8@example.com")

    event = create_event(client, admin)

    booking_response = book(client, user, event["id"], 2)

    booking_id = booking_response.json()["id"]

    first_cancel = client.delete(
        f"/bookings/{booking_id}",
        headers=user
    )

    second_cancel = client.delete(
        f"/bookings/{booking_id}",
        headers=user
    )

    assert first_cancel.status_code == 200
    assert second_cancel.status_code == 400


def test_user_cannot_cancel_another_users_booking(client):
    admin = create_account(client, "admin9@example.com", "admin")
    user1 = create_account(client, "user9a@example.com")
    user2 = create_account(client, "user9b@example.com")

    event = create_event(client, admin)

    booking_response = book(client, user1, event["id"], 1)

    booking_id = booking_response.json()["id"]

    response = client.delete(
        f"/bookings/{booking_id}",
        headers=user2
    )

    assert response.status_code == 403

    event_response = client.get(f"/events/{event['id']}")

    assert event_response.json()["available_tickets"] == 9


def test_nonexistent_booking_returns_404(client):
    user = create_account(client, "user10@example.com")

    response = client.delete(
        "/bookings/9999",
        headers=user
    )

    assert response.status_code == 404


def test_nonexistent_event_returns_404(client):
    user = create_account(client, "user11@example.com")

    response = book(client, user, 9999, 1)

    assert response.status_code == 404
