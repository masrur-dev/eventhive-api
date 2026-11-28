import dotenv from "dotenv";

dotenv.config();

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required");
}

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is required");
}

const port = Number(process.env.PORT || 5000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("Invalid PORT");
}

const config = {
  port: Number(process.env.PORT || 5000),
  database_url: process.env.DATABASE_URL || "",
  jwt_secret: process.env.JWT_SECRET || "",
  jwt_expires_in: process.env.JWT_EXPIRES_IN || "",
};

export { config };
