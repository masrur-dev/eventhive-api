import type { Request, Response } from "express";

import * as eventService from "./event.service";
import { AppError } from "../../utils/AppError";
import { sendResponse } from "../../utils/sendResponse";

// Validate Event ID
function parseEventId(value: unknown): number {
  if (typeof value !== "string" || !/^\d+$/.test(value)) {
    throw new AppError(400, "Invalid event id");
  }

  const id = Number(value);

  if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
    throw new AppError(400, "Invalid event id");
  }

  return id;
}

// Create Event
async function createEventController(
  req: Request,
  res: Response
) {
  if (!req.user) {
    throw new AppError(401, "Unauthorized");
  }

  const result = await eventService.createEvent(
    req.body,
    req.user.id
  );

  sendResponse(
    res,
    201,
    "Event created successfully",
    result
  );
}

// Get All Events
async function getAllEventsController(
  req: Request,
  res: Response
) {
  const search =
    typeof req.query.search === "string"
      ? req.query.search.trim()
      : undefined;

  const result = await eventService.getAllEvents(search);

  sendResponse(
    res,
    200,
    "Events retrieved successfully",
    result
  );
}

// Get Single Event
async function getEventByIdController(
  req: Request,
  res: Response
) {
  const id = parseEventId(req.params.id);

  const result = await eventService.getEventById(id);

  sendResponse(
    res,
    200,
    "Event retrieved successfully",
    result
  );
}

// Update Event
async function updateEventController(
  req: Request,
  res: Response
) {
  if (!req.user) {
    throw new AppError(401, "Unauthorized");
  }

  const id = parseEventId(req.params.id);

  const result = await eventService.updateEvent(
    id,
    req.user.id,
    req.body,
    req.user.role
  );

  sendResponse(
    res,
    200,
    "Event updated successfully",
    result
  );
}

// Delete Event
async function deleteEventController(
  req: Request,
  res: Response
) {
  if (!req.user) {
    throw new AppError(401, "Unauthorized");
  }

  const id = parseEventId(req.params.id);

  const result = await eventService.deleteEvent(
    id,
    req.user.id,
    req.user.role
  );

  sendResponse(
    res,
    200,
    "Event deleted successfully",
    result
  );
}

export {
  createEventController,
  getAllEventsController,
  getEventByIdController,
  updateEventController,
  deleteEventController,
};