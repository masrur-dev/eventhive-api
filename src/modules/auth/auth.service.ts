import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";

import { config } from "../../config/env";
import { AppError } from "../../utils/AppError";
import type { ISignup, ILogin } from "./auth.interface";
import { findUserByEmail, createUser } from "./auth.repository";

// Signup Service
async function signup(data: ISignup) {
  const existingUser = await findUserByEmail(data.email);

  if (existingUser) {
    throw new AppError(409, "Email already registered");
  }

  if (Buffer.byteLength(data.password, "utf8") > 72) {
    throw new AppError(400, "Password is too long");
  }

  const hashedPassword = await bcrypt.hash(data.password, 10);

  const user = await createUser({
    ...data,
    password: hashedPassword,
  });

  const { password, ...safeUser } = user;

  return safeUser;
}

// Login Service
async function login(data: ILogin) {
  const user = await findUserByEmail(data.email);

  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  if (Buffer.byteLength(data.password, "utf8") > 72) {
    throw new AppError(401, "Invalid email or password");
  }

  const isPasswordValid = await bcrypt.compare(
    data.password,
    user.password
  );

  if (!isPasswordValid) {
    throw new AppError(401, "Invalid email or password");
  }

  // Generate JWT Token
  const token = jwt.sign(
    {
      id: user.id,
      role: user.role,
    },
    config.jwt_secret,
    {
      expiresIn: config.jwt_expires_in as SignOptions["expiresIn"],
    }
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}

export { signup, login };