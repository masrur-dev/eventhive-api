import { Router } from "express";

import {
  createBookingController,
  getUserBookingsController,
  cancelBookingController,
} from "./booking.controller";

import { createBookingSchema } from "./booking.validation";

import { authenticate } from "../../middleware/auth.middleware";
import { validateRequest } from "../../middleware/validate.middleware";

const router = Router();

// Book Event Tickets
router.post(
  "/",
  authenticate,
  validateRequest(createBookingSchema),
  createBookingController
);

// Get User Bookings
router.get(
  "/",
  authenticate,
  getUserBookingsController
);

// Cancel Booking
router.patch(
  "/:id/cancel",
  authenticate,
  cancelBookingController
);

export { router as bookingRoutes };