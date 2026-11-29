import { pool } from "../../config/db";
import type { IUser, ISignup } from "./auth.interface";

async function findUserByEmail(
  email: string
): Promise<IUser | null> {
  const result = await pool.query<IUser>(
    "SELECT * FROM users WHERE email = $1",
    [email]
  );

  return result.rows[0] ?? null;
}

async function createUser(data: ISignup): Promise<IUser> {
  const result = await pool.query<IUser>(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [
      data.name,
      data.email,
      data.password,
      data.role ?? "attendee",
    ]
  );

  const user = result.rows[0];

  if (!user) {
    throw new Error("Failed to create user");
  }

  return user;
}

export { findUserByEmail, createUser };