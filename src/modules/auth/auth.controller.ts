import type { Request, Response } from "express";
import { signup, login } from "./auth.service";
import { sendResponse } from "../../utils/sendResponse";

async function signupController(
  req: Request,
  res: Response
) {
  const result = await signup(req.body);

  sendResponse(
    res,
    201,
    "User registered successfully",
    result
  );
}

async function loginController(
  req: Request,
  res: Response
) {
  const result = await login(req.body);

  sendResponse(
    res,
    200,
    "Login successful",
    result
  );
}

export { signupController, loginController };