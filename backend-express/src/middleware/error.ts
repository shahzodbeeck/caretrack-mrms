import { NextFunction, Request, Response } from "express";
import { Prisma } from "@prisma/client";

/** Wrap an async route handler so thrown errors reach the error middleware. */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function notFound(_req: Request, res: Response) {
  res.status(404).json({ detail: "Not found." });
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  console.error(err);

  // Map known Prisma errors to clean responses (never leak the internal message).
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2025") return res.status(404).json({ detail: "Not found." });
    if (err.code === "P2002") return res.status(400).json({ detail: "A record with this value already exists." });
    if (err.code === "P2003") return res.status(400).json({ detail: "A related record does not exist." });
    return res.status(400).json({ detail: "Invalid request." });
  }
  if (err instanceof Prisma.PrismaClientValidationError) {
    return res.status(400).json({ detail: "Invalid request data." });
  }

  const status = err?.status ?? 500;
  res.status(status).json({ detail: status === 500 ? "Internal server error." : err?.message ?? "Error." });
}
