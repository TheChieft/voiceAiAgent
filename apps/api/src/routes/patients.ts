import { Hono } from "hono";
import {
  createPatientSchema,
  updatePatientSchema,
} from "@voice-ai-agent/shared";
import type { Bindings } from "../app";
import { HttpError } from "../lib/errors";
import { fail, ok } from "../lib/response";
import { PatientsService } from "../services/patients.service";

export const patientRoutes = new Hono<{ Bindings: Bindings }>();

patientRoutes.post("/patients", async (c) => {
  const body = await c.req.json().catch(() => null);
  if (!body) {
    console.warn(
      JSON.stringify({
        event: "validation_failed",
        route: "POST /patients",
        reason: "invalid_json_body",
      }),
    );
    throw new HttpError(400, "BAD_REQUEST", "Invalid JSON body");
  }

  const parsed = createPatientSchema.safeParse(body);
  if (!parsed.success) {
    console.warn(
      JSON.stringify({
        event: "validation_failed",
        route: "POST /patients",
        details: parsed.error.flatten(),
      }),
    );
    return fail(
      {
        code: "VALIDATION_ERROR",
        message: "Invalid patient payload",
        details: parsed.error.flatten(),
      },
      422,
    );
  }

  const service = new PatientsService(c.env.DB);
  const created = await service.create(parsed.data);
  return ok(created, 201);
});

patientRoutes.get("/patients", async (c) => {
  const service = new PatientsService(c.env.DB);

  const filters = {
    last_name: c.req.query("last_name") || undefined,
    date_of_birth: c.req.query("date_of_birth") || undefined,
    phone_number: c.req.query("phone_number")?.replace(/\D/g, "") || undefined,
  };

  const patients = await service.list(filters);
  return ok(patients);
});

patientRoutes.get("/patients/:id", async (c) => {
  const service = new PatientsService(c.env.DB);
  const patient = await service.getById(c.req.param("id"));
  return ok(patient);
});

patientRoutes.delete("/patients/:id", async (c) => {
  const service = new PatientsService(c.env.DB);
  const result = await service.softDelete(c.req.param("id"));
  return ok(result);
});

patientRoutes.put("/patients/:id", async (c) => {
  const body = await c.req.json().catch(() => null);
  if (!body) {
    console.warn(
      JSON.stringify({
        event: "validation_failed",
        route: "PUT /patients/:id",
        reason: "invalid_json_body",
      }),
    );
    throw new HttpError(400, "BAD_REQUEST", "Invalid JSON body");
  }

  const parsed = updatePatientSchema.safeParse(body);
  if (!parsed.success) {
    console.warn(
      JSON.stringify({
        event: "validation_failed",
        route: "PUT /patients/:id",
        details: parsed.error.flatten(),
      }),
    );
    return fail(
      {
        code: "VALIDATION_ERROR",
        message: "Invalid patient payload",
        details: parsed.error.flatten(),
      },
      422,
    );
  }

  const service = new PatientsService(c.env.DB);
  const updated = await service.update(c.req.param("id"), parsed.data);
  return ok(updated);
});
