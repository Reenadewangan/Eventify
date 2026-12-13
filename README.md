# Eventify – Event Ticket Booking System

A full-stack Event Ticket Booking System built using **FastAPI, React, PostgreSQL, and Tailwind CSS**. Eventify allows users to discover upcoming events, search and filter events, book tickets, and manage their bookings. Administrators can manage events, control seat availability, and monitor event information.

The project was developed as a Test-Driven Development (TDD) assessment, following the Red-Green-Refactor approach and using AI tools as development assistants.

---

## 1. Project Overview

Eventify is a web-based event management and ticket booking platform designed to simplify the process of discovering events and reserving tickets.

The application provides role-based functionality for two types of users:

- **User:** Register, log in, explore events, search events, book tickets, view bookings, and cancel eligible bookings.
- **Admin:** Manage events, update event details, delete events, add seats, and manage event availability.

The application uses PostgreSQL for persistent data storage and JWT-based authentication to secure protected API endpoints.

## 2. Features

### User Features

- User registration and login.
- Secure JWT-based authentication.
- Retrieve authenticated user profile.
- Browse upcoming events.
- Search and filter events.
- View event details.
- Book one or multiple tickets.
- View personal booking history.
- Cancel bookings before an event starts.
- View booking status and ticket information.
- Switch between dark and light themes.

### Admin Features

- Admin authentication and role-based access.
- Create new events.
- Update existing event details.
- Delete events.
- Add additional seats to existing events.
- Access the admin dashboard.
- Manage event information and availability.

### Booking and Business Logic

- Unique event codes.
- Ticket quantity validation.
- Prevention of bookings beyond available seats.
- Prevention of bookings for past events.
- Automatic seat deduction after successful booking.
- Booking price recorded at the time of purchase.
- Booking cancellation with seat restoration.
- Prevention of unauthorized cancellations.
- Prevention of duplicate booking cancellations.

## 3. Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript |
| Styling | HTML5, CSS3, Tailwind CSS |
| Routing | React Router |
| Icons | Lucide React |
| API Communication | Axios |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Authentication | JWT |
| Password Security | Password Hashing |
| Backend Testing | Pytest |
| Frontend Testing | Vitest, React Testing Library |
| Version Control | Git, GitHub |

## 4. Application Architecture

Eventify follows a client-server architecture.

1. The React frontend provides the user interface.
2. Axios communicates with the FastAPI backend through REST APIs.
3. FastAPI handles authentication, authorization, event management, and booking operations.
4. SQLAlchemy manages database interactions.
5. PostgreSQL stores users, events, and booking records.
6. JWT tokens secure authenticated operations.

### Architecture Flow

```text
             USER / ADMIN
                   |
                   v
          REACT FRONTEND
          (React + Tailwind)
                   |
                   v
             AXIOS CLIENT
                   |
                   v
           FASTAPI BACKEND
                   |
          -------------------
          |        |        |
          v        v        v
        AUTH     EVENTS   BOOKINGS
          |        |        |
          -------------------
                   |
                   v
             SQLALCHEMY
                   |
                   v
              POSTGRESQL
```

## 5. Database Design

Eventify uses PostgreSQL as its persistent database.

The database manages the following core entities:

### Users

Stores user account information:

- User ID
- Name
- Email
- Hashed password
- Role (User/Admin)

### Events

Stores event information:

- Event ID
- Unique event code
- Event name
- Venue
- Category
- Event date and time
- Ticket price
- Available seats

### Bookings

Stores booking information:

- Booking ID
- User reference
- Event reference
- Number of tickets
- Total booking price
- Booking timestamp
- Booking status (Confirmed/Cancelled)

Relationships between users, events, and bookings maintain booking ownership and event information.

## 6. REST API Documentation

The backend exposes RESTful APIs through FastAPI.

**Base URL:**

```text
http://127.0.0.1:8000
```

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate a user |
| GET | `/api/auth/me` | Retrieve the currently authenticated user's profile |

### Events APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/events` | Retrieve upcoming events |
| GET | `/api/events/search` | Search and filter events |
| POST | `/api/events` | Create an event (Admin only) |
| PUT | `/api/events/{id}` | Update an event (Admin only) |
| DELETE | `/api/events/{id}` | Delete an event (Admin only) |
| POST | `/api/events/{id}/book` | Book event tickets (if implemented) |
| POST | `/api/events/{id}/add-seats` | Add seats to an event (Admin only) |

### Bookings APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/bookings/` | Book event tickets |
| GET | `/api/bookings/me` | Retrieve the current user's bookings |
| DELETE | `/bookings/{booking_id}` | Cancel a booking |

### Authentication and Authorization

- Users authenticate through the login endpoint.
- Successful authentication provides a JWT access token.
- Protected endpoints require a valid authentication token.
- Admin-only operations require administrator authorization.
- Users can only cancel their own eligible bookings.

### Interactive API Documentation

FastAPI provides interactive API documentation through Swagger UI.

```text
http://127.0.0.1:8000/docs
```

## 7. Business Rules and Validations

Eventify implements important business rules to maintain booking consistency.

| Business Rule | Expected Behavior |
|---|---|
| Unique event code | Duplicate event codes are rejected |
| Ticket quantity | Must be a whole number of at least one |
| Seat availability | Bookings cannot exceed available seats |
| Past events | Cannot be booked |
| Booking price | Calculated using the ticket price at booking time |
| Cancellation ownership | Only the booking owner can cancel |
| Cancellation timing | Cancellation is allowed only before the event starts |
| Double cancellation | A booking cannot be cancelled twice |
| Seat restoration | Cancelled tickets are returned to available seats |

## 8. Installation and Setup

### Prerequisites

Install the following:

- Python 3.x
- Node.js and npm
- PostgreSQL
- Git

### Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd Eventify
```

### Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate the virtual environment on Windows:

```powershell
.venv\Scripts\Activate.ps1
```

Install backend dependencies:

```bash
pip install -r requirements.txt
```

Configure environment variables in the backend `.env` file according to the application's configuration.

Example configuration (adjust variable names to match the implementation):

```env
DATABASE_URL=postgresql://username:password@localhost:5432/eventify
SECRET_KEY=your_secret_key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

Create the PostgreSQL database and ensure the backend database connection is configured correctly.

Start the backend using the actual FastAPI application module:

```bash
uvicorn <backend_module>:app --reload
```

Backend default address:

```text
http://127.0.0.1:8000
```

### Frontend Setup

Open a separate terminal:

```bash
cd frontend
```

Install frontend dependencies:

```bash
npm install
```

Start the React development server:

```bash
npm run dev
```

Open the frontend URL displayed by Vite in the terminal.

## 9. Testing

Testing was an important part of the development process. The application was developed using the Test-Driven Development approach.

### TDD Approach

The development process followed three stages:

**Red:** Write tests for expected behavior and verify that they fail.

**Green:** Implement the minimum functionality required to pass the tests.

**Refactor:** Improve code structure, readability, and maintainability while keeping the tests passing.

### Backend Testing

Framework: Pytest

Run backend tests:

```bash
pytest -v
```

Backend tests cover the implemented APIs and business logic, including:

- Authentication and authorization.
- User operations.
- Event management.
- Database operations.
- Ticket booking.
- Seat availability.
- Booking cancellation.
- Business-rule validations.

### Frontend Testing

Framework: Vitest and React Testing Library.

Run frontend tests:

```bash
npm run test:run
```

Frontend tests cover the implemented components, user interactions, and application behavior.

### Test Report

| Test Suite | Status |
|---|---|
| Backend tests | Passed |
| Frontend tests | Passed |
| End-to-end workflow testing | Completed |
| Authentication and authorization testing | Completed |
| Event management testing | Completed |
| Booking and cancellation testing | Completed |

All implemented test suites have been executed successfully.

Exact test counts and execution output can be included in the final test report.

## 10. Application Screenshots

Screenshots of the completed application will be maintained in the repository.

Suggested screenshot organization:

```text
screenshots/
    home.png
    login.png
    register.png
    events.png
    event-details.png
    my-bookings.png
    profile.png
    admin-dashboard.png
    admin-events.png
    dark-theme.png
    light-theme.png
    backend-tests.png
    frontend-tests.png
```

Screenshots should represent the actual final application and test results.

## 11. My AI Usage

AI tools were used as development assistants throughout the project.

### AI Tools Used

**ChatGPT**

ChatGPT was used for:

- Discussing application architecture and feature planning.
- Understanding REST API design and backend implementation.
- Generating and reviewing code suggestions.
- Writing and improving test cases.
- Debugging backend and frontend issues.
- Understanding authentication, authorization, and database concepts.
- Improving React components and UI design.
- Reviewing code quality and suggesting refactoring.
- Preparing technical documentation.

### How AI Was Used

AI assistance was used during different stages of development, including planning, implementation, testing, debugging, and documentation.

Generated suggestions were reviewed and adapted during development rather than being treated as automatically correct solutions.

### Reflection on AI Usage

AI tools helped accelerate development, improve problem-solving efficiency, and provide explanations for unfamiliar technical concepts.

They were particularly useful when debugging errors, exploring alternative implementation approaches, and developing meaningful test cases.

However, AI-generated code and suggestions required manual review and verification. Application behavior was validated through actual execution and testing.

The project demonstrates the use of AI as a development assistant while maintaining responsibility for implementation decisions, code quality, and testing.

## 12. AI Conversation History

As required by the assessment, the repository includes a `prompts/` directory containing the complete AI conversation history used during development.

Suggested structure:

```text
prompts/
    <original ChatGPT conversation exports>
```

Conversation histories must be included in their original exported formats without summarization, editing, or conversion, except for permitted redaction of credentials, personal information, and local file paths.

All AI sessions used during the assessment should be included.

## 13. Git and Version Control

Git was used to track development progress and maintain a history of implementation changes.

The project follows descriptive commit messages to document development milestones.

For AI-assisted commits, the required AI co-author trailer is included.

Example:

```text
feat: Implement event booking functionality

Implemented ticket booking and seat availability updates.

Co-authored-by: ChatGPT <AI@users.noreply.github.com>
```

The repository is maintained as a fresh repository for this assessment, with its first commit dated after receiving the assessment.

## 14. Future Improvements

Potential future enhancements include:

- Online payment gateway integration.
- Email booking confirmations.
- QR-code-based digital tickets.
- Event recommendations.
- Deployment with cloud infrastructure.
- Advanced analytics for administrators.

## 15. Author

**Project:** Eventify – Event Ticket Booking System

**Developer:** Reena Dewangan

**GitHub:** <https://github.com/Reenadewangan>

---
