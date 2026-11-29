import { pool } from "../../config/db";
import type { PoolClient } from "pg";

import type {
  IBooking,
  IUserBooking,
} from "./booking.interface";

// Create Booking
async function createBooking(
  eventId: number,
  attendeeId: number,
  ticketsBooked: number,
  totalPrice: string,
  client: PoolClient
): Promise<IBooking> {
  const result = await client.query<IBooking>(
    `INSERT INTO bookings (
      event_id,
      attendee_id,
      tickets_booked,
      total_price,
      status
    )
    VALUES ($1, $2, $3, $4, 'confirmed')
    RETURNING *`,
    [
      eventId,
      attendeeId,
      ticketsBooked,
      totalPrice,
    ]
  );

  const booking = result.rows[0];

  if (!booking) {
    throw new Error("Failed to create booking");
  }

  return booking;
}

// Get User Bookings
async function getUserBookings(
  userId: number
): Promise<IUserBooking[]> {
  const result = await pool.query<IUserBooking>(
    `SELECT
      bookings.id,
      json_build_object(
        'id', events.id,
        'title', events.title,
        'date', events.date,
        'location', events.location
      ) AS event,
      bookings.tickets_booked,
      bookings.total_price,
      bookings.status,
      bookings.created_at
    FROM bookings
    JOIN events
      ON bookings.event_id = events.id
    WHERE bookings.attendee_id = $1
    ORDER BY bookings.created_at DESC`,
    [userId]
  );

  return result.rows;
}

// Get Booking By ID
async function getBookingById(
  id: number,
  client: PoolClient
): Promise<IBooking | null> {
  const result = await client.query<IBooking>(
    `SELECT * FROM bookings
     WHERE id = $1`,
    [id]
  );

  return result.rows[0] ?? null;
}

// Lock Booking By ID
async function lockBookingById(
  id: number,
  client: PoolClient
): Promise<IBooking | null> {
  const result = await client.query<IBooking>(
    `SELECT * FROM bookings
     WHERE id = $1
     FOR UPDATE`,
    [id]
  );

  return result.rows[0] ?? null;
}

// Decrease Available Seats
async function decreaseAvailableSeats(
  eventId: number,
  ticketsBooked: number,
  client: PoolClient
): Promise<void> {
  const result = await client.query(
    `UPDATE events SET
      available_seats = available_seats - $1,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = $2
      AND available_seats >= $1`,
    [ticketsBooked, eventId]
  );

  if (result.rowCount !== 1) {
    throw new Error("Failed to decrease available seats");
  }
}

// Restore Available Seats
async function restoreAvailableSeats(
  eventId: number,
  ticketsBooked: number,
  client: PoolClient
): Promise<void> {
  const result = await client.query(
    `UPDATE events SET
      available_seats = available_seats + $1,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = $2
      AND available_seats + $1 <= total_seats`,
    [ticketsBooked, eventId]
  );

  if (result.rowCount !== 1) {
    throw new Error("Failed to restore available seats");
  }
}

// Cancel Booking
async function cancelBooking(
  id: number,
  client: PoolClient
): Promise<IBooking> {
  const result = await client.query<IBooking>(
    `UPDATE bookings SET
      status = 'cancelled',
      updated_at = CURRENT_TIMESTAMP
    WHERE id = $1
      AND status = 'confirmed'
    RETURNING *`,
    [id]
  );

  const booking = result.rows[0];

  if (!booking) {
    throw new Error("Failed to cancel booking");
  }

  return booking;
}

export {
  createBooking,
  getUserBookings,
  getBookingById,
  lockBookingById,
  decreaseAvailableSeats,
  restoreAvailableSeats,
  cancelBooking,
};