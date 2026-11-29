import { z } from "zod";

const signupSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.email().max(255),
  password: z.string().min(1),
  role: z.enum(["attendee", "organizer"]).default("attendee"),
});

const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export { signupSchema, loginSchema };