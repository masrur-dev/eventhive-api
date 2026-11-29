import { Router } from "express";

import {
  signupController,
  loginController,
} from "./auth.controller";

import {
  signupSchema,
  loginSchema,
} from "./auth.validation";

import { validateRequest } from "../../middleware/validate.middleware";

const router = Router();

router.post(
  "/signup",
  validateRequest(signupSchema),
  signupController
);

router.post(
  "/login",
  validateRequest(loginSchema),
  loginController
);

export { router as authRoutes };