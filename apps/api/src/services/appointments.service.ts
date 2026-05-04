import type {
  CreateAppointmentInput,
  UpdateAppointmentInput,
} from "@voice-ai-agent/shared";
import { HttpError } from "../lib/errors";
import { AppointmentsRepository } from "../repositories/appointments.repository";

export class AppointmentsService {
  private readonly repo: AppointmentsRepository;

  constructor(db: D1Database) {
    this.repo = new AppointmentsRepository(db);
  }

  async create(input: CreateAppointmentInput) {
    const appointmentId = crypto.randomUUID();
    const nowIso = new Date().toISOString();

    console.info(
      JSON.stringify({
        event: "appointment_create_payload",
        appointment_id: appointmentId,
        payload: input,
      }),
    );

    await this.repo.create(appointmentId, input, nowIso);
    const created = await this.repo.getById(appointmentId);

    if (!created) {
      console.error(
        JSON.stringify({
          event: "appointment_create_outcome",
          appointment_id: appointmentId,
          success: false,
        }),
      );
      throw new HttpError(
        500,
        "CREATE_FAILED",
        "Appointment was not persisted",
      );
    }

    console.info(
      JSON.stringify({
        event: "appointment_create_outcome",
        appointment_id: appointmentId,
        success: true,
      }),
    );

    return created;
  }

  async list(filters: {
    phone_number?: string;
    status?: string;
    appointment_type?: string;
  }) {
    return this.repo.list(filters);
  }

  async getById(appointmentId: string) {
    const appt = await this.repo.getById(appointmentId);
    if (!appt) {
      throw new HttpError(404, "NOT_FOUND", "Appointment not found");
    }

    return appt;
  }

  async softDelete(appointmentId: string) {
    const nowIso = new Date().toISOString();
    const deleted = await this.repo.softDelete(appointmentId, nowIso);

    console.info(
      JSON.stringify({
        event: "appointment_delete_outcome",
        appointment_id: appointmentId,
        success: deleted,
      }),
    );

    if (!deleted) {
      throw new HttpError(404, "NOT_FOUND", "Appointment not found");
    }

    return { appointment_id: appointmentId, deleted_at: nowIso };
  }

  async update(appointmentId: string, input: UpdateAppointmentInput) {
    const nowIso = new Date().toISOString();

    console.info(
      JSON.stringify({
        event: "appointment_update_payload",
        appointment_id: appointmentId,
        payload: input,
      }),
    );

    const updated = await this.repo.update(appointmentId, input, nowIso);

    console.info(
      JSON.stringify({
        event: "appointment_update_outcome",
        appointment_id: appointmentId,
        success: updated,
      }),
    );

    if (!updated) {
      throw new HttpError(404, "NOT_FOUND", "Appointment not found");
    }

    const appt = await this.repo.getById(appointmentId);
    if (!appt) {
      throw new HttpError(404, "NOT_FOUND", "Appointment not found");
    }

    return appt;
  }
}
