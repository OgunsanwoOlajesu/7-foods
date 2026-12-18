import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";
import { AppError } from "./AppErrors";

export function validate(schema: ZodType) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const problems = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));
      throw new AppError("Validation failed", 422, problems);
    }
    req.body = result.data;
    next();
  };
}
