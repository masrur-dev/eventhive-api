import type { Request, Response, NextFunction } from "express";

import { AppError } from "../utils/AppError";

function notFound(req: Request, res: Response, next: NextFunction) {
  next(new AppError(404, `Not Found - ${req.originalUrl}`));
}

export { notFound };
