import type { Request, Response } from "express";

import * as bookingService from "./booking.service";

import { AppError } from "../../utils/AppError";
import { sendResponse } from "../../utils/sendResponse";

// Validate Booking ID
function parseBookingId(value: unknown): number {
  if (typeof value !== "string" || !/^\d+$/.test(value)) {
    throw new AppError(400, "Invalid booking id");
  }

  const id = Number(value);

  if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
    throw new AppError(400, "Invalid booking id");
  }

  return id;
}

// Book Event Tickets
async function createBookingController(
  req: Request,
  res: Response
) {
  if (!req.user) {
    throw new AppError(401, "Unauthorized");
  }

  const result = await bookingService.createBooking(
    req.body,
    req.user.id
  );

  sendResponse(
    res,
    201,
    "Tickets booked successfully",
    result
  );
}

// Get User Bookings
async function getUserBookingsController(
  req: Request,
  res: Response
) {
  if (!req.user) {
    throw new AppError(401, "Unauthorized");
  }

  const result = await bookingService.getUserBookings(
    req.user.id
  );

  sendResponse(
    res,
    200,
    "Bookings retrieved successfully",
    result
  );
}

// Cancel Booking
async function cancelBookingController(
  req: Request,
  res: Response
) {
  if (!req.user) {
    throw new AppError(401, "Unauthorized");
  }

  const id = parseBookingId(req.params.id);

  const result = await bookingService.cancelBooking(
    id,
    req.user.id
  );

  sendResponse(
    res,
    200,
    "Booking cancelled successfully",
    result
  );
}

export {
  createBookingController,
  getUserBookingsController,
  cancelBookingController,
};