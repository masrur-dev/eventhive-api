
# EventHive API

EventHive is a RESTful event management and ticket booking API
built with Node.js, Express.js, TypeScript, and PostgreSQL.

The platform allows organizers to create and manage events,
while authenticated users can book tickets, view their bookings,
and cancel reservations.

## Live Server

Base URL: <https://eventhive-api-zr4u.onrender.com>

## GitHub Repository

[https://github.com/masrur-dev/eventhive-api](https://github.com/masrur-dev/eventhive-api)

## Features

- User registration and login
- JWT-based authentication
- Role-based access control
- Secure password hashing using bcrypt
- Event creation, retrieval, updating, and deletion
- Case-insensitive event search
- Ticket booking and cancellation
- Automatic seat availability management
- Transaction-based database operations
- Concurrent booking protection
- Centralized error handling
- Request validation using Zod
- Parameterized SQL queries

## Technology Stack

| Technology | Purpose |
| --- | --- |
| Node.js 22 | JavaScript runtime |
| TypeScript | Type safety |
| Express.js | Backend framework |
| PostgreSQL | Relational database |
| Neon | Cloud database |
| pg | PostgreSQL driver |
| JWT | Authentication |
| bcrypt | Password hashing |
| Zod | Request validation |
| tsup | Production build |
| tsx | Development server |

## Project Architecture

The project follows a modular layered architecture.

    src/
    ├── config/
    ├── middleware/
    ├── modules/
    │   ├── auth/
    │   ├── event/
    │   └── booking/
    ├── types/
    ├── utils/
    ├── app.ts
    └── server.ts

Request flow:

    Route → Middleware → Controller
          → Service → Repository → Database

## Database Design

The PostgreSQL database contains three relational tables:

- users
- events
- bookings

Database integrity is maintained using primary keys,
foreign keys, unique constraints, check constraints,
and transactions.

The database schema is available in the root schema.sql file.

## User Roles

### Organizer

- Create events
- Update own events
- Delete own events
- Book tickets for other organizers' events
- View and cancel own bookings

### Attendee

- Browse and search events
- View event details
- Book event tickets
- View own bookings
- Cancel own bookings

## API Endpoints

### Authentication

| Method | Endpoint | Access |
| --- | --- | --- |
| POST | /api/v1/auth/signup | Public |
| POST | /api/v1/auth/login | Public |

### Events

| Method | Endpoint | Access |
| --- | --- | --- |
| POST | /api/v1/events | Organizer |
| GET | /api/v1/events | Public |
| GET | /api/v1/events/:id | Public |
| PATCH | /api/v1/events/:id | Event owner |
| DELETE | /api/v1/events/:id | Event owner |

### Bookings

| Method | Endpoint | Access |
| --- | --- | --- |
| POST | /api/v1/bookings | Authenticated |
| GET | /api/v1/bookings | Authenticated |
| PATCH | /api/v1/bookings/:id/cancel | Booking owner |

## Authentication

Protected endpoints require a valid JWT token in
the Authorization header.

    Authorization: Bearer YOUR_JWT_TOKEN

The API also supports passing the raw JWT token
in the Authorization header.

## Business Rules

- Only organizers can create events.
- Organizers can update or delete their own events.
- Users cannot book their own events.
- Users cannot book tickets for past events.
- Bookings cannot exceed available seats.
- Cancelled bookings restore available seats.
- Already cancelled bookings cannot be cancelled again.
- Events with confirmed bookings cannot be deleted.
- Event capacity cannot be reduced below confirmed tickets.
- Event price changes do not affect existing booking prices.
- Concurrent bookings are protected through transactions
  and PostgreSQL row-level locking.

## Installation and Setup

### Prerequisites

- Node.js 22
- npm
- PostgreSQL database or Neon account
- Git

### Install Dependencies

    npm install

### Configure Environment Variables

Copy the environment template.

    cp .env.example .env

Update the environment variables:

    PORT=5000
    DATABASE_URL=your_postgresql_connection_string
    JWT_SECRET=your_secure_jwt_secret
    JWT_EXPIRES_IN=7d

Never commit the actual .env file.

### Initialize Database

Execute the schema.sql file in your PostgreSQL database.

### Run Development Server

    npm run dev

The API will be available at:

    http://localhost:5000

### TypeScript Validation

    npm run typecheck

### Production Build

    npm run build

### Start Production Server

    npm start

## API Response Format

### Successful Response

    {
      "success": true,
      "message": "Operation successful",
      "data": {}
    }

### Error Response

    {
      "success": false,
      "message": "Error message"
    }

## HTTP Status Codes

| Status | Description |
| --- | --- |
| 200 | Successful request |
| 201 | Resource created |
| 400 | Invalid request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Resource not found |
| 409 | Conflict |
| 500 | Internal server error |

## Testing

The API has been tested locally using cURL
and Thunder Client.

Verified scenarios include:

- All ten API endpoints
- Duplicate email rejection
- Invalid login credentials
- Invalid JWT rejection
- Unauthorized resource access
- Insufficient ticket availability
- Booking cancellation and seat restoration
- Event capacity recalculation
- Existing booking price preservation
- Concurrent ticket booking
- Cascade deletion
- Past-event booking restriction

## Author

Md Sahriyar Masrur

GitHub: https://github.com/masrur-dev

## Project Purpose

This project was developed as a backend development
assignment to demonstrate REST API design, authentication,
relational database management, and transactional
business logic.
