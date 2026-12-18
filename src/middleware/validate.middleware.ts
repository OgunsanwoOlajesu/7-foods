import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { ValidationError } from "../core/errors/AppErrors";

interface Schemas {
  body?: z.ZodType;
  query?: z.ZodType;
  params?: z.ZodType;
}
export function validate(schemas: Schemas) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const issues: Array<{ location: string; path: string; message: string }> =
      [];

    for (const location of ["params", "query", "body"] as const) {
      const schema = schemas[location];
      if (!schema) continue;
      const result = schema.safeParse(req[location] ?? {});
      if (!result.success) {
        for (const i of result.error.issues) {
          issues.push({ location, path: i.path.join("."), message: i.message });
        }
        continue;
      }
      Object.defineProperty(req, location, {
        value: result.data,
        writable: true,
        configurable: true,
        enumerable: true,
      });
    }
    if (issues.length) return next(new ValidationError(issues));
    next();
  };
  
}
