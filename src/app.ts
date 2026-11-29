import express from "express";

import { authRoutes } from "./modules/auth/auth.routes";
import { eventRoutes } from "./modules/event/event.routes";
import { bookingRoutes } from "./modules/booking/booking.routes";

import { notFound } from "./middleware/notFound.middleware";
import { globalErrorHandler } from "./middleware/error.middleware";

const app = express();

// Global Middleware
app.use(express.json());

// Root Route
app.get("/", (req, res) => {
  res.send("Welcome to EventHive API");
});

// API Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/events", eventRoutes);
app.use("/api/v1/bookings", bookingRoutes);

// Error Middleware
app.use(notFound);
app.use(globalErrorHandler);

export { app };