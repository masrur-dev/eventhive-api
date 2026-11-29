import type {
  Request,
  Response,
  NextFunction,
} from "express";

import type { ZodType } from "zod";
import { AppError } from "../utils/AppError";

function validateRequest(schema: ZodType) {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return next(
        new AppError(400, "Validation failed")
      );
    }

    req.body = result.data;

    next();
  };
}

export { validateRequest };