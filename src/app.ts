import express from "express";
import { globalErrorHandler } from "./middleware/error.middleware";
import { notFound } from "./middleware/notFound.middleware";

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Welcome to EventHive API");
});

app.use(notFound);
app.use(globalErrorHandler);

export { app };
