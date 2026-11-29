import { AppError } from "../../utils/AppError";

import type {
  ICreateEvent,
  IUpdateEvent,
} from "./event.interface";

import type { UserRole } from "../auth/auth.interface";

import * as eventRepository from "./event.repository";

// Create Event
async function createEvent(
  data: ICreateEvent,
  organizerId: number
) {
  return await eventRepository.createEvent(
    data,
    organizerId
  );
}

// Get All Events
async function getAllEvents(search?: string) {
  return await eventRepository.getAllEvents(search);
}

// Get Single Event
async function getEventById(id: number) {
  const event = await eventRepository.getEventDetails(id);

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  return event;
}

// Update Event
async function updateEvent(
  id: number,
  organizerId: number,
  data: IUpdateEvent,
  role: UserRole
) {
  return await eventRepository.withTransaction(
    async (client) => {
      const event = await eventRepository.lockEventById(
        id,
        client
      );

      if (!event) {
        throw new AppError(404, "Event not found");
      }

      if (
        role !== "organizer" ||
        event.organizer_id !== organizerId
      ) {
        throw new AppError(403, "Forbidden");
      }

      if (Object.keys(data).length === 0) {
        throw new AppError(
          400,
          "At least one field is required"
        );
      }

      let availableSeats = event.available_seats;

      if (data.total_seats !== undefined) {
        const confirmedTickets =
          await eventRepository.getConfirmedTickets(
            id,
            client
          );

        availableSeats =
          data.total_seats - confirmedTickets;

        if (availableSeats < 0) {
          throw new AppError(
            400,
            "Total seats cannot be less than confirmed tickets"
          );
        }
      }

      return await eventRepository.updateEvent(
        id,
        data,
        availableSeats,
        client
      );
    }
  );
}

// Delete Event
async function deleteEvent(
  id: number,
  organizerId: number,
  role: UserRole
) {
  return await eventRepository.withTransaction(
    async (client) => {
      const event = await eventRepository.lockEventById(
        id,
        client
      );

      if (!event) {
        throw new AppError(404, "Event not found");
      }

      if (
        role !== "organizer" ||
        event.organizer_id !== organizerId
      ) {
        throw new AppError(403, "Forbidden");
      }

      const hasBookings =
        await eventRepository.hasConfirmedBookings(
          id,
          client
        );

      if (hasBookings) {
        throw new AppError(
          400,
          "Cannot delete event with confirmed bookings"
        );
      }

      await eventRepository.deleteEvent(id, client);

      return null;
    }
  );
}

export {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};