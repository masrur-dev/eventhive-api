import { Router } from "express";

import {
  createEventController,
  getAllEventsController,
  getEventByIdController,
  updateEventController,
  deleteEventController,
} from "./event.controller";

import {
  createEventSchema,
  updateEventSchema,
} from "./event.validation";

import {
  authenticate,
  authorize,
} from "../../middleware/auth.middleware";

import { validateRequest } from "../../middleware/validate.middleware";

const router = Router();

// Create Event
router.post(
  "/",
  authenticate,
  authorize("organizer"),
  validateRequest(createEventSchema),
  createEventController
);

// Get All Events
router.get(
  "/",
  getAllEventsController
);

// Get Single Event
router.get(
  "/:id",
  getEventByIdController
);

// Update Event
router.patch(
  "/:id",
  authenticate,
  validateRequest(updateEventSchema),
  updateEventController
);

// Delete Event
router.delete(
  "/:id",
  authenticate,
  deleteEventController
);

export { router as eventRoutes };