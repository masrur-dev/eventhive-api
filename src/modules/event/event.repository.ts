import { pool } from "../../config/db";
import type { PoolClient } from "pg";

import type {
  ICreateEvent,
  IUpdateEvent,
  IEvent,
} from "./event.interface";

// Create Event
async function createEvent(
  data: ICreateEvent,
  organizerId: number
): Promise<IEvent> {
  const result = await pool.query<IEvent>(
    `INSERT INTO events (
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
    RETURNING *`,
    [
      data.title,
      data.description,
      data.category,
      data.date,
      data.location,
      data.total_seats,
      data.price,
      organizerId,
    ]
  );

  const event = result.rows[0];

  if (!event) {
    throw new Error("Failed to create event");
  }

  return event;
}

// Get All Events
async function getAllEvents(
  search?: string
): Promise<IEvent[]> {
  if (search) {
    const result = await pool.query<IEvent>(
      `SELECT * FROM events
       WHERE title ILIKE $1
       OR description ILIKE $1
       ORDER BY created_at DESC`,
      [`%${search}%`]
    );

    return result.rows;
  }

  const result = await pool.query<IEvent>(
    `SELECT * FROM events
     ORDER BY created_at DESC`
  );

  return result.rows;
}

// Get Event By ID
async function getEventById(
  id: number
): Promise<IEvent | null> {
  const result = await pool.query<IEvent>(
    "SELECT * FROM events WHERE id = $1",
    [id]
  );

  return result.rows[0] ?? null;
}

// Get Event Details With Organizer
async function getEventDetails(id: number) {
  const result = await pool.query<
    IEvent & {
      organizer: {
        id: number;
        name: string;
        email: string;
      };
    }
  >(
    `SELECT
      events.*,
      json_build_object(
        'id', users.id,
        'name', users.name,
        'email', users.email
      ) AS organizer
    FROM events
    JOIN users
      ON events.organizer_id = users.id
    WHERE events.id = $1`,
    [id]
  );

  return result.rows[0] ?? null;
}

// Database Transaction
async function withTransaction<T>(
  operation: (client: PoolClient) => Promise<T>
): Promise<T> {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await operation(client);

    await client.query("COMMIT");

    return result;
  } catch (error) {
    await client.query("ROLLBACK");

    throw error;
  } finally {
    client.release();
  }
}

// Lock Event By ID
async function lockEventById(
  id: number,
  client: PoolClient
): Promise<IEvent | null> {
  const result = await client.query<IEvent>(
    `SELECT * FROM events
     WHERE id = $1
     FOR UPDATE`,
    [id]
  );

  return result.rows[0] ?? null;
}

// Get Confirmed Tickets
async function getConfirmedTickets(
  eventId: number,
  client: PoolClient
): Promise<number> {
  const result = await client.query<{ total: string }>(
    `SELECT COALESCE(SUM(tickets_booked), 0) AS total
     FROM bookings
     WHERE event_id = $1
     AND status = 'confirmed'`,
    [eventId]
  );

  return Number(result.rows[0]?.total ?? 0);
}

// Check Confirmed Bookings
async function hasConfirmedBookings(
  eventId: number,
  client: PoolClient
): Promise<boolean> {
  const result = await client.query<{ exists: boolean }>(
    `SELECT EXISTS (
      SELECT 1 FROM bookings
      WHERE event_id = $1
      AND status = 'confirmed'
    ) AS exists`,
    [eventId]
  );

  return result.rows[0]?.exists ?? false;
}

// Update Event
async function updateEvent(
  id: number,
  data: IUpdateEvent,
  availableSeats: number,
  client: PoolClient
): Promise<IEvent> {
  const result = await client.query<IEvent>(
    `UPDATE events SET
      title = COALESCE($1, title),
      description = COALESCE($2, description),
      category = COALESCE($3, category),
      date = COALESCE($4, date),
      location = COALESCE($5, location),
      total_seats = COALESCE($6, total_seats),
      price = COALESCE($7, price),
      available_seats = $8,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = $9
    RETURNING *`,
    [
      data.title ?? null,
      data.description ?? null,
      data.category ?? null,
      data.date ?? null,
      data.location ?? null,
      data.total_seats ?? null,
      data.price ?? null,
      availableSeats,
      id,
    ]
  );

  const event = result.rows[0];

  if (!event) {
    throw new Error("Failed to update event");
  }

  return event;
}

// Delete Event
async function deleteEvent(
  id: number,
  client: PoolClient
): Promise<void> {
  await client.query(
    "DELETE FROM events WHERE id = $1",
    [id]
  );
}

export {
  createEvent,
  getAllEvents,
  getEventById,
  getEventDetails,
  withTransaction,
  lockEventById,
  getConfirmedTickets,
  hasConfirmedBookings,
  updateEvent,
  deleteEvent,
};