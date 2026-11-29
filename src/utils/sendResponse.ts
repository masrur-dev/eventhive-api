import type { Response } from "express";
import { success } from "zod";

function sendResponse<T>(
  res: Response,
  statusCode: number,
  message: string,
  data: T,
) {
  res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

export { sendResponse };
