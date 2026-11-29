import { z } from "zod";

const createEventSchema = z.object({
  title: z.string().trim().min(1).max(255),

  description: z.string().trim().min(1),

  category: z.string().trim().min(1).max(100),

  date: z.iso.datetime({ offset: true }),

  location: z.string().trim().min(1).max(255),

  total_seats: z.number().int().positive(),

  price: z.number().nonnegative(),
});

const updateEventSchema = createEventSchema
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "At least one field is required",
    }
  );

export { createEventSchema, updateEventSchema };