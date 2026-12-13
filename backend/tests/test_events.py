
from datetime import datetime, timedelta, timezone

from app.models.user import User
from app.models.event import Event
from tests.conftest import TestingSessionLocal


def create_authenticated_user(client, role="user"):
    """Register a user, optionally promote them to admin, and log in."""

    email = f"{role}@example.com"
    password = "SecurePass123!"

    response = client.post(
        "/api/auth/register",
        json={
            "name": "Test User",
            "email": email,
            "password": password
        }
    )

    assert response.status_code == 201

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

    login_response = client.post(
        "/api/auth/login",
        data={
            "username": email,
            "password": password
        }
    )

    assert login_response.status_code == 200

    token = login_response.json()["access_token"]

    return {
        "Authorization": f"Bearer {token}"
    }


def event_payload(**overrides):
    """Return a valid event creation payload."""

    payload = {
        "title": "Python Developer Conference",
        "description": "A technology conference",
        "location": "Raipur",
        "category": "Conference",
        "event_date": (
            datetime.now(timezone.utc) + timedelta(days=30)
        ).isoformat(),
        "total_tickets": 100,
        "ticket_price": "499.00"
    }

    payload.update(overrides)
    return payload


def test_admin_can_create_event(client):
    headers = create_authenticated_user(client, "admin")

    response = client.post(
        "/events/",
        json=event_payload(),
        headers=headers
    )

    assert response.status_code == 201

    data = response.json()

    assert data["title"] == "Python Developer Conference"
    assert data["location"] == "Raipur"
    assert data["total_tickets"] == 100
    assert data["available_tickets"] == 100


def test_regular_user_cannot_create_event(client):
    headers = create_authenticated_user(client, "user")

    response = client.post(
        "/events/",
        json=event_payload(),
        headers=headers
    )

    assert response.status_code == 403


def test_unauthenticated_user_cannot_create_event(client):
    response = client.post(
        "/events/",
        json=event_payload()
    )

    assert response.status_code == 401


def test_admin_cannot_create_event_with_past_date(client):
    headers = create_authenticated_user(client, "admin")

    past_date = (
        datetime.now(timezone.utc) - timedelta(days=1)
    ).isoformat()

    response = client.post(
        "/events/",
        json=event_payload(event_date=past_date),
        headers=headers
    )

    assert response.status_code == 400


def test_event_creation_rejects_zero_tickets(client):
    headers = create_authenticated_user(client, "admin")

    response = client.post(
        "/events/",
        json=event_payload(total_tickets=0),
        headers=headers
    )

    assert response.status_code == 422


def test_get_event_by_id(client):
    headers = create_authenticated_user(client, "admin")

    create_response = client.post(
        "/events/",
        json=event_payload(),
        headers=headers
    )

    event_id = create_response.json()["id"]

    response = client.get(f"/events/{event_id}")

    assert response.status_code == 200
    assert response.json()["id"] == event_id


def test_get_nonexistent_event(client):
    response = client.get("/events/99999")

    assert response.status_code == 404


def test_search_events_by_name(client):
    headers = create_authenticated_user(client, "admin")

    client.post(
        "/events/",
        json=event_payload(),
        headers=headers
    )

    response = client.get(
        "/events/search",
        params={"name": "Python"}
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert "Python" in response.json()[0]["title"]


def test_admin_can_update_event(client):
    headers = create_authenticated_user(client, "admin")

    create_response = client.post(
        "/events/",
        json=event_payload(),
        headers=headers
    )

    event_id = create_response.json()["id"]

    response = client.put(
        f"/events/{event_id}",
        json={"title": "Updated Conference"},
        headers=headers
    )

    assert response.status_code == 200
    assert response.json()["title"] == "Updated Conference"


def test_regular_user_cannot_update_event(client):
    admin_headers = create_authenticated_user(client, "admin")

    create_response = client.post(
        "/events/",
        json=event_payload(),
        headers=admin_headers
    )

    event_id = create_response.json()["id"]

    user_headers = create_authenticated_user(client, "user")

    response = client.put(
        f"/events/{event_id}",
        json={"title": "Unauthorized Update"},
        headers=user_headers
    )

    assert response.status_code == 403


def test_admin_can_delete_event(client):
    headers = create_authenticated_user(client, "admin")

    create_response = client.post(
        "/events/",
        json=event_payload(),
        headers=headers
    )

    event_id = create_response.json()["id"]

    response = client.delete(
        f"/events/{event_id}",
        headers=headers
    )

    assert response.status_code == 200

    get_response = client.get(f"/events/{event_id}")

    assert get_response.status_code == 404
