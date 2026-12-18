import type { NextFunction, Request, Response } from "express";
import { AppError } from "../shared/AppErrors";

// Express knows this is an error handler because it has FOUR parameters.
// Any error thrown anywhere in the app ends up here.
export function errorHandler(
  error: any,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  // 1. An error we threw on purpose: send its message and status.
  if (error instanceof AppError) {
    return res.status(error.status).json({
      success: false,
      message: error.message,
      ...(error.details ? { details: error.details } : {}),
    });
  }

  // 2. MongoDB refused a duplicate value (for example the same email twice).
  if (error.code === 11000) {
    return res
      .status(409)
      .json({ success: false, message: "This value already exists" });
  }

  // 3. The client sent broken JSON.
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "Invalid JSON" });
  }

  // 4. Anything else is OUR bug. Log it for us, hide the details from the client.
  console.error(error);
  res.status(500).json({ success: false, message: "Something went wrong" });
}
