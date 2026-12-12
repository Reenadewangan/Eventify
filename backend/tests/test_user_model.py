
from app.models.user import User


def test_user_model_has_required_columns():
    columns = User.__table__.columns

    assert "id" in columns
    assert "name" in columns
    assert "email" in columns
    assert "hashed_password" in columns
    assert "role" in columns
    assert "created_at" in columns


def test_user_email_is_unique():
    email_column = User.__table__.columns["email"]

    assert email_column.unique is True


def test_user_default_role():
    role_column = User.__table__.columns["role"]

    assert role_column.default.arg == "user"
