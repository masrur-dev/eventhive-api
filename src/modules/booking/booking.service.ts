import { AppError } from "../../utils/AppError";

import type { ICreateBooking } from "./booking.interface";

import * as bookingRepository from "./booking.repository";
import * as eventRepository from "../event/event.repository";

// Book Event Tickets
async function createBooking(
  data: ICreateBooking,
  userId: number
) {
  return await eventRepository.withTransaction(
    async (client) => {
      const event = await eventRepository.lockEventById(
        data.event_id,
        client
      );

      // Check event existence
      if (!event) {
        throw new AppError(404, "Event not found");
      }

      // Organizer cannot book own event
      if (event.organizer_id === userId) {
        throw new AppError(
          403,
          "You cannot book your own event"
        );
      }

      // Check event date
      if (new Date(event.date).getTime() <= Date.now()) {
        throw new AppError(
          400,
          "Event has already passed"
        );
      }

      // Check available seats
      if (event.available_seats < data.tickets_booked) {
        throw new AppError(
          400,
          "Insufficient available seats"
        );
      }

      // Calculate total price using integer cents
      const priceInCents = BigInt(
        event.price.replace(".", "")
      );

      const totalInCents =
        priceInCents * BigInt(data.tickets_booked);

      // NUMERIC(12, 2) database limit
      if (totalInCents > 999999999999n) {
        throw new AppError(
          400,
          "Total booking price exceeds allowed limit"
        );
      }

      const totalPrice =
        `${totalInCents / 100n}.${String(
          totalInCents % 100n
        ).padStart(2, "0")}`;

      // Decrease available seats
      await bookingRepository.decreaseAvailableSeats(
        event.id,
        data.tickets_booked,
        client
      );

      // Create booking
      const booking = await bookingRepository.createBooking(
        event.id,
        userId,
        data.tickets_booked,
        totalPrice,
        client
      );

      return booking;
    }
  );
}

// Get User Bookings
async function getUserBookings(userId: number) {
  return await bookingRepository.getUserBookings(userId);
}

// Cancel Booking
async function cancelBooking(
  id: number,
  userId: number
) {
  return await eventRepository.withTransaction(
    async (client) => {
      const existingBooking =
        await bookingRepository.getBookingById(
          id,
          client
        );

      if (!existingBooking) {
        throw new AppError(404, "Booking not found");
      }

      // Lock event first
      const event = await eventRepository.lockEventById(
        existingBooking.event_id,
        client
      );

      if (!event) {
        throw new AppError(404, "Booking not found");
      }

      // Lock booking record
      const booking =
        await bookingRepository.lockBookingById(
          id,
          client
        );

      if (!booking) {
        throw new AppError(404, "Booking not found");
      }

      // Check ownership
      if (booking.attendee_id !== userId) {
        throw new AppError(403, "Forbidden");
      }

      // Check booking status
      if (booking.status === "cancelled") {
        throw new AppError(
          409,
          "Booking is already cancelled"
        );
      }

      // Check event date
      if (new Date(event.date).getTime() <= Date.now()) {
        throw new AppError(
          400,
          "Event has already passed"
        );
      }

      // Cancel booking
      const cancelledBooking =
        await bookingRepository.cancelBooking(
          id,
          client
        );

      // Restore available seats
      await bookingRepository.restoreAvailableSeats(
        booking.event_id,
        booking.tickets_booked,
        client
      );

      return cancelledBooking;
    }
  );
}

export {
  createBooking,
  getUserBookings,
  cancelBooking,
};