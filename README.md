# Event API

Event API is a RESTful event management and ticket booking API built with Node.js, Express.js, TypeScript, and PostgreSQL.

The platform allows organizers to create and manage events, while authenticated users can book tickets, view their bookings, and cancel reservations.

## Live Server

- Live API: <https://eventhive-api-zr4u.onrender.com>
- GitHub Repository: <https://github.com/masrur-dev/eventhive-api>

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

| Technology | Purpose             |
| ---------- | ------------------- |
| Node.js 22 | JavaScript runtime  |
| TypeScript | Type safety         |
| Express.js | Backend framework   |
| PostgreSQL | Relational database |
| Neon       | Cloud database      |
| pg         | PostgreSQL driver   |
| JWT        | Authentication      |
| bcrypt     | Password hashing    |
| Zod        | Request validation  |
| tsup       | Production build    |
| tsx        | Development server  |
| Render     | Backend deployment  |

## Project Architecture

The project follows a modular layered architecture to maintain separation of concerns and improve code maintainability.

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

### Request Flow

    Client Request
          ↓
        Route
          ↓
      Middleware
          ↓
      Controller
          ↓
        Service
          ↓
      Repository
          ↓
      PostgreSQL

## Database Design

The PostgreSQL database contains three relational tables.

### Users

Stores user information, hashed passwords, and user roles.

### Events

Stores event details, organizer information, ticket prices, and seat availability.

### Bookings

Stores ticket reservations, attendee information, booking status, and total booking prices.

### Database Relationships

- One user can organize multiple events.
- One user can create multiple bookings.
- One event can have multiple bookings.

Database integrity is maintained using primary keys, foreign keys, unique constraints, check constraints, and transactions.

The database schema is available in the root `schema.sql` file.

## User Roles

### Organizer

- Create events
- Browse and search events
- View event details
- Update own events
- Delete own events
- Book tickets for other organizers' events
- View own bookings
- Cancel own bookings

### Attendee

- Browse and search events
- View event details
- Book event tickets
- View own bookings
- Cancel own bookings

## API Endpoints

### Authentication

| Method | Endpoint            | Access |
| ------ | ------------------- | ------ |
| POST   | /api/v1/auth/signup | Public |
| POST   | /api/v1/auth/login  | Public |

### Events

| Method | Endpoint           | Access      |
| ------ | ------------------ | ----------- |
| POST   | /api/v1/events     | Organizer   |
| GET    | /api/v1/events     | Public      |
| GET    | /api/v1/events/:id | Public      |
| PATCH  | /api/v1/events/:id | Event owner |
| DELETE | /api/v1/events/:id | Event owner |

### Bookings

| Method | Endpoint                    | Access        |
| ------ | --------------------------- | ------------- |
| POST   | /api/v1/bookings            | Authenticated |
| GET    | /api/v1/bookings            | Authenticated |
| PATCH  | /api/v1/bookings/:id/cancel | Booking owner |

## Authentication

The API uses JSON Web Tokens (JWT) for authentication.

After a successful login, the server generates a signed JWT containing the user's ID and role.

Protected endpoints require a valid token in the Authorization header.

    Authorization: Bearer YOUR_JWT_TOKEN

The API also supports passing the raw JWT token in the Authorization header.

Invalid, missing, or expired tokens return a 401 Unauthorized response.

## Role-Based Access Control

The application supports two roles:

- organizer
- attendee

Authentication middleware verifies the user's identity, while authorization middleware and service-level ownership checks control access to protected resources.

Users cannot modify resources that belong to other users without the required permissions.

## SQL Injection Prevention

The application uses parameterized SQL queries through the PostgreSQL driver.

Example:

    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );

User input is passed separately from SQL statements to prevent SQL injection.

Database queries are managed within the repository layer.

## Business Rules

- Only organizers can create events.
- Organizers can update or delete their own events.
- Users cannot book their own events.
- Users cannot book tickets for past events.
- Bookings cannot exceed available seats.
- Successful bookings reduce available seats.
- Cancelled bookings restore available seats.
- Already cancelled bookings cannot be cancelled again.
- Past-event bookings cannot be cancelled.
- Events with confirmed bookings cannot be deleted.
- Event capacity cannot be reduced below confirmed tickets.
- Event price changes do not affect existing booking prices.
- Concurrent bookings are protected through transactions and PostgreSQL row-level locking.

## Installation and Setup

### Prerequisites

- Node.js 22
- npm
- PostgreSQL database or Neon account
- Git

### Clone the Repository

    git clone https://github.com/masrur-dev/eventhive-api.git

### Navigate to the Project Directory

    cd eventhive-api

### Install Dependencies

    npm ci

### Configure Environment Variables

Copy the environment template.

    cp .env.example .env

Update the environment variables:

    PORT=5000
    DATABASE_URL=your_postgresql_connection_string
    JWT_SECRET=your_secure_jwt_secret
    JWT_EXPIRES_IN=7d

Never commit the actual `.env` file or expose sensitive credentials.

### Initialize the Database

Execute the `schema.sql` file in your PostgreSQL database before starting the application.

### Run the Development Server

    npm run dev

The API will be available at:

    http://localhost:5000

### TypeScript Validation

    npm run typecheck

### Production Build

    npm run build

### Start the Production Server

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

| Status | Description           |
| ------ | --------------------- |
| 200    | Successful request    |
| 201    | Resource created      |
| 400    | Invalid request       |
| 401    | Unauthorized          |
| 403    | Forbidden             |
| 404    | Resource not found    |
| 409    | Conflict              |
| 500    | Internal server error |

## Security Features

- bcrypt password hashing
- JWT authentication
- Token expiration
- Role-based authorization
- Resource ownership validation
- Parameterized SQL queries
- Environment variable configuration
- Zod request validation
- Database constraints
- Centralized error handling

## Testing

The API has been tested locally using cURL.

Verified scenarios include:

- All ten required API endpoints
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

## Deployment

The application is deployed on Render with a Neon PostgreSQL database.

### Build Command

    npm ci --include=dev && npm run build

### Start Command

    npm start

### Live API

<https://eventhive-api-zr4u.onrender.com>

## Author

### Md Sahriyar Masrur

GitHub: https://github.com/masrur-dev

## Project Purpose

This project was developed as a backend development assignment to demonstrate REST API design, authentication, authorization, relational database management, modular architecture, and transactional business logic.

## Project Demonstration Video

[Watch Event API Project Demonstration](https://drive.google.com/file/d/1c9GYUIApncJmH2H2_liqueCbkrIKRLwe/view?usp=drive_link)