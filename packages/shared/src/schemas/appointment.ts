import { z } from "zod";

const nameRegex = /^[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ'\-\s]{0,99}$/;

const normalizePhone = (value: string) => value.replace(/\D/g, "");

const colombiaPhoneRefine = (value: string) => {
  let v = value.replace(/\D/g, "");

  if (v.startsWith("57") && v.length > 10) {
    v = v.slice(2);
  }

  if (v.startsWith("00357") && v.length > 10) {
    v = v.replace(/^00357/, "");
  }

  return /^3\d{9}$/.test(v);
};

const normalizePreferredDate = (value: string) => value.trim();

const notPastDate = (value: string) => {
  const parsed = new Date(value);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return parsed >= today;
};

const nullOrBlankToUndefined = (value: unknown) => {
  if (value === null || value === undefined) return undefined;
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  return trimmed.length === 0 ? undefined : trimmed;
};

export const createAppointmentSchema = z.object({
  first_name: z.string().trim().regex(nameRegex, "Invalid first_name"),
  last_name: z.string().trim().regex(nameRegex, "Invalid last_name"),
  date_of_birth: z
    .preprocess(nullOrBlankToUndefined, z.string().optional())
    .refine((v) => !v || !Number.isNaN(Date.parse(v)), "Invalid date_of_birth")
    .transform((v) =>
      v ? new Date(v as string).toISOString().slice(0, 10) : undefined,
    ),
  phone_number: z
    .string()
    .transform(normalizePhone)
    .refine(colombiaPhoneRefine, "Invalid phone_number"),
  email: z.preprocess(nullOrBlankToUndefined, z.string().email().optional()),
  appointment_type: z.enum([
    "general_medicine",
    "specialist",
    "lab_test",
    "dental",
    "other",
  ]),
  reason: z.string().trim().min(5, "reason must be at least 5 characters"),
  preferred_date: z
    .preprocess(nullOrBlankToUndefined, z.string().optional())
    .refine(
      (v) => !v || !Number.isNaN(Date.parse(v as string)),
      "Invalid preferred_date",
    )
    .refine(
      (v) => !v || notPastDate(v as string),
      "preferred_date cannot be in the past",
    )
    .transform((v) =>
      v ? new Date(v as string).toISOString().slice(0, 10) : undefined,
    ),
  preferred_time_window: z.preprocess(
    nullOrBlankToUndefined,
    z.string().trim().max(50).optional(),
  ),
  city: z.preprocess(
    nullOrBlankToUndefined,
    z.string().trim().max(100).optional(),
  ),
  notes: z.preprocess(
    nullOrBlankToUndefined,
    z.string().trim().max(500).optional(),
  ),
});

export const updateAppointmentSchema = createAppointmentSchema
  .partial()
  .refine(
    (v) => Object.keys(v).length > 0,
    "At least one field is required for update",
  );

export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>;
export type UpdateAppointmentInput = z.infer<typeof updateAppointmentSchema>;
