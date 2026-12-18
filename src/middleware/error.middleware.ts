// import type { NextFunction, Request, Response } from "express";
// import mongoose from "mongoose";
// import { isProduction } from "../config/env";
// import {
//   AppError,
//   ConflictError,
//   NotFoundError,
//   ValidationError,
// } from "../core/errors/AppErrors";
// import { logger } from "../utils/loggers";

// /** Runs when NO route matched the URL. */
// export function notFoundHandler(
//   req: Request,
//   _res: Response,
//   next: NextFunction,
// ): void {
//   next(new NotFoundError(`Route ${req.method} ${req.originalUrl}`));
// }

// /** Translates low-level errors (Mongoose, MongoDB, bad JSON) into our AppError family. */
// function normalise(err: unknown): AppError {
//   if (err instanceof AppError) return err;

//   if (err instanceof mongoose.Error.ValidationError) {
//     return new ValidationError(
//       Object.values(err.errors).map((e) => ({
//         location: "body",
//         path: e.path,
//         message: e.message,
//       })),
//     );
//   }
//   // E11000 = "duplicate key": a unique index refused a second copy (e.g. the same email twice).
//   if (
//     typeof err === "object" &&
//     err !== null &&
//     (err as { code?: number }).code === 11000
//   ) {
//     const fields = Object.keys((err as { keyValue?: object }).keyValue ?? {});
//     return new ConflictError(
//       `Duplicate value for ${fields.join(", ") || "a unique field"}`,
//     );
//   }
//   // express.json() throws a SyntaxError for malformed JSON.
//   if (err instanceof SyntaxError && "body" in err)
//     return new AppError("Malformed JSON body", 400, "BAD_REQUEST");
//   // express.json() also throws for oversized bodies. These errors carry their own 4xx `status`.
//   const status = (err as { status?: number } | null)?.status;
//   if (typeof status === "number" && status >= 400 && status < 500) {
//     return new AppError(
//       status === 413 ? "Request body is too large" : "Bad request",
//       status,
//       status === 413 ? "PAYLOAD_TOO_LARGE" : "BAD_REQUEST",
//     );
//   }
//   return new AppError(
//     "Something went wrong on our side",
//     500,
//     "INTERNAL_ERROR",
//   );
// }

// /**
//  * The central error handler - the LAST middleware. Every `throw` in any
//  * controller, service or repository ends up here, and the client always gets
//  * the same response shape. Express 5 forwards errors from async functions
//  * automatically, so controllers need no try/catch.
//  *
//  * Express recognises an error handler by its FOUR parameters, so `_next` must stay.
//  */
// export function errorHandler(
//   err: unknown,
//   req: Request,
//   res: Response,
//   _next: NextFunction,
// ): void {
//   const appError = normalise(err);

//   if (appError.statusCode >= 500)
//     logger.error(
//       { err, requestId: req.id, path: req.originalUrl },
//       "Unhandled error",
//     );

//   res.status(appError.statusCode).json({
//     success: false,
//     error: {
//       code: appError.code,
//       message: appError.message,
//       ...(appError.details !== undefined ? { details: appError.details } : {}),
//       // Stack traces help us in development but must never reach production users.
//       ...(!isProduction && appError.statusCode >= 500 && err instanceof Error
//         ? { stack: err.stack }
//         : {}),
//     },
//     requestId: req.id,
//   });
// }
