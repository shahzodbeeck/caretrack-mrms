import express from "express";
import cors from "cors";
import morgan from "morgan";
import { authenticate } from "./middleware/auth";
import { errorHandler, notFound } from "./middleware/error";
import apiRouter from "./routes";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use(morgan("dev"));

  // Attach req.user when a valid token is present (soft auth, global).
  app.use(authenticate);

  app.use("/api", apiRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
