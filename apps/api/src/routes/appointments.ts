import { Hono } from "hono";
import {
  createAppointmentSchema,
  updateAppointmentSchema,
} from "@voice-ai-agent/shared";
import type { Bindings } from "../app";
import { HttpError } from "../lib/errors";
import { fail, ok } from "../lib/response";
import { AppointmentsService } from "../services/appointments.service";

export const appointmentRoutes = new Hono<{ Bindings: Bindings }>();

appointmentRoutes.post("/appointments", async (c) => {
  const body = await c.req.json().catch(() => null);
  if (!body) {
    console.warn(
      JSON.stringify({
        event: "validation_failed",
        route: "POST /appointments",
        reason: "invalid_json_body",
      }),
    );
    throw new HttpError(400, "BAD_REQUEST", "Invalid JSON body");
  }

  const parsed = createAppointmentSchema.safeParse(body);
  if (!parsed.success) {
    console.warn(
      JSON.stringify({
        event: "validation_failed",
        route: "POST /appointments",
        details: parsed.error.flatten(),
      }),
    );
    return fail(
      {
        code: "VALIDATION_ERROR",
        message: "Invalid appointment payload",
        details: parsed.error.flatten(),
      },
      422,
    );
  }

  const service = new AppointmentsService(c.env.DB);
  const created = await service.create(parsed.data);
  return ok(created, 201);
});

appointmentRoutes.get("/appointments", async (c) => {
  const service = new AppointmentsService(c.env.DB);

  const filters = {
    phone_number: c.req.query("phone_number")?.replace(/\D/g, "") || undefined,
    status: c.req.query("status") || undefined,
    appointment_type: c.req.query("appointment_type") || undefined,
  };

  const list = await service.list(filters);
  return ok(list);
});

appointmentRoutes.get("/appointments/:id", async (c) => {
  const service = new AppointmentsService(c.env.DB);
  const appt = await service.getById(c.req.param("id"));
  return ok(appt);
});

appointmentRoutes.delete("/appointments/:id", async (c) => {
  const service = new AppointmentsService(c.env.DB);
  const result = await service.softDelete(c.req.param("id"));
  return ok(result);
});

appointmentRoutes.put("/appointments/:id", async (c) => {
  const body = await c.req.json().catch(() => null);
  if (!body) {
    console.warn(
      JSON.stringify({
        event: "validation_failed",
        route: "PUT /appointments/:id",
        reason: "invalid_json_body",
      }),
    );
    throw new HttpError(400, "BAD_REQUEST", "Invalid JSON body");
  }

  const parsed = updateAppointmentSchema.safeParse(body);
  if (!parsed.success) {
    console.warn(
      JSON.stringify({
        event: "validation_failed",
        route: "PUT /appointments/:id",
        details: parsed.error.flatten(),
      }),
    );
    return fail(
      {
        code: "VALIDATION_ERROR",
        message: "Invalid appointment payload",
        details: parsed.error.flatten(),
      },
      422,
    );
  }

  const service = new AppointmentsService(c.env.DB);
  const updated = await service.update(c.req.param("id"), parsed.data);
  return ok(updated);
});
