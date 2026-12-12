
from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def test_register_user_success():
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Reena",
            "email": "reena@example.com",
            "password": "SecurePass123!"
        }
    )

    assert response.status_code == 201

    data = response.json()

    assert data["name"] == "Reena"
    assert data["email"] == "reena@example.com"
    assert data["role"] == "user"
    assert "hashed_password" not in data
    assert "password" not in data


def test_register_duplicate_email():
    payload = {
        "name": "Reena",
        "email": "duplicate@example.com",
        "password": "SecurePass123!"
    }

    first_response = client.post(
        "/api/auth/register",
        json=payload
    )

    second_response = client.post(
        "/api/auth/register",
        json=payload
    )

    assert first_response.status_code == 201
    assert second_response.status_code == 409


def test_register_invalid_email():
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Reena",
            "email": "invalid-email",
            "password": "SecurePass123!"
        }
    )

    assert response.status_code == 422


def test_register_short_password():
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Reena",
            "email": "short@example.com",
            "password": "123"
        }
    )

    assert response.status_code == 422
