import { z } from "zod";

const usPhoneRegex = /^\d{10}$/;
const zipRegex = /^\d{5}(?:-\d{4})?$/;
const nameRegex = /^[A-Za-z][A-Za-z'\-\s]{0,49}$/;
const sexValues = ["Male", "Female", "Other", "Decline to Answer"] as const;

const usStates = [
  "AL",
  "AK",
  "AZ",
  "AR",
  "CA",
  "CO",
  "CT",
  "DE",
  "FL",
  "GA",
  "HI",
  "ID",
  "IL",
  "IN",
  "IA",
  "KS",
  "KY",
  "LA",
  "ME",
  "MD",
  "MA",
  "MI",
  "MN",
  "MS",
  "MO",
  "MT",
  "NE",
  "NV",
  "NH",
  "NJ",
  "NM",
  "NY",
  "NC",
  "ND",
  "OH",
  "OK",
  "OR",
  "PA",
  "RI",
  "SC",
  "SD",
  "TN",
  "TX",
  "UT",
  "VT",
  "VA",
  "WA",
  "WV",
  "WI",
  "WY",
  "DC",
] as const;

const normalizePhone = (value: string) => value.replace(/\D/g, "");

const nullOrBlankToUndefined = (value: unknown) => {
  if (value === null || value === undefined) return undefined;
  if (typeof value !== "string") return value;

  const trimmed = value.trim();
  return trimmed.length === 0 ? undefined : trimmed;
};

const normalizeSex = (value: string): string => {
  const normalized = value.trim().toLowerCase();
  if (normalized === "male") return "Male";
  if (normalized === "female") return "Female";
  if (normalized === "other") return "Other";
  if (
    normalized === "decline to answer" ||
    normalized === "decline" ||
    normalized === "prefer not to say"
  ) {
    return "Decline to Answer";
  }

  return value;
};

const dateOfBirthSchema = z
  .string()
  .transform((value) => value.trim())
  .refine((value) => !Number.isNaN(Date.parse(value)), "Invalid date_of_birth")
  .refine(
    (value) => new Date(value) <= new Date(),
    "date_of_birth cannot be in the future",
  )
  .transform((value) => new Date(value).toISOString().slice(0, 10));

export const createPatientSchema = z.object({
  first_name: z.string().trim().regex(nameRegex, "Invalid first_name"),
  last_name: z.string().trim().regex(nameRegex, "Invalid last_name"),
  date_of_birth: dateOfBirthSchema,
  sex: z.preprocess(
    (value) => (typeof value === "string" ? normalizeSex(value) : value),
    z.enum(sexValues),
  ),
  phone_number: z
    .string()
    .transform(normalizePhone)
    .refine((value) => usPhoneRegex.test(value), "Invalid phone_number"),
  address_line_1: z.string().trim().min(1).max(100),
  city: z.string().trim().min(1).max(100),
  state: z
    .string()
    .trim()
    .toUpperCase()
    .refine(
      (value) => usStates.includes(value as (typeof usStates)[number]),
      "Invalid state",
    ),
  zip_code: z.string().trim().regex(zipRegex, "Invalid zip_code"),
  email: z.preprocess(nullOrBlankToUndefined, z.string().email().optional()),
  address_line_2: z.preprocess(
    nullOrBlankToUndefined,
    z.string().trim().max(100).optional(),
  ),
  insurance_provider: z.preprocess(
    nullOrBlankToUndefined,
    z.string().trim().max(100).optional(),
  ),
  insurance_member_id: z.preprocess(
    nullOrBlankToUndefined,
    z.string().trim().max(100).optional(),
  ),
  preferred_language: z.preprocess(
    nullOrBlankToUndefined,
    z.string().trim().max(50).optional(),
  ),
  emergency_contact_name: z.preprocess(
    nullOrBlankToUndefined,
    z.string().trim().max(100).optional(),
  ),
  emergency_contact_phone: z.preprocess(
    (value) => {
      const normalized = nullOrBlankToUndefined(value);
      return normalized;
    },
    z
      .string()
      .transform(normalizePhone)
      .refine(
        (value) => usPhoneRegex.test(value),
        "Invalid emergency_contact_phone",
      )
      .optional(),
  ),
});

export const updatePatientSchema = createPatientSchema
  .partial()
  .refine(
    (value) => Object.keys(value).length > 0,
    "At least one field is required for update",
  );

export type CreatePatientInput = z.infer<typeof createPatientSchema>;
export type UpdatePatientInput = z.infer<typeof updatePatientSchema>;
