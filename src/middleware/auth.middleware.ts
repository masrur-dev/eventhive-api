import type {
  Request,
  Response,
  NextFunction,
} from "express";

import jwt from "jsonwebtoken";
import { config } from "../config/env";
import { AppError } from "../utils/AppError";
import type { UserRole } from "../modules/auth/auth.interface";

function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const authorization = req.headers.authorization;

  if (!authorization) {
    return next(new AppError(401, "Unauthorized"));
  }

  const token = authorization
    .replace(/^Bearer\s+/i, "")
    .trim();

  if (!token) {
    return next(new AppError(401, "Unauthorized"));
  }

  try {
    const decoded = jwt.verify(
      token,
      config.jwt_secret,
      { algorithms: ["HS256"] }
    );

    if (
      typeof decoded !== "object" ||
      typeof decoded.id !== "number" ||
      !Number.isInteger(decoded.id) ||
      decoded.id <= 0 ||
      !["attendee", "organizer"].includes(decoded.role)
    ) {
      return next(new AppError(401, "Invalid token"));
    }

    req.user = {
      id: decoded.id,
      role: decoded.role as UserRole,
    };
  } catch {
    return next(new AppError(401, "Invalid token"));
  }

  next();
}

function authorize(...allowedRoles: UserRole[]) {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    if (!req.user) {
      return next(new AppError(401, "Unauthorized"));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError(403, "Forbidden"));
    }

    next();
  };
}

export { authenticate, authorize };