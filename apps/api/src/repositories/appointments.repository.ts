import type {
  CreateAppointmentInput,
  UpdateAppointmentInput,
} from "@voice-ai-agent/shared";

export type AppointmentRow = {
  appointment_id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string | null;
  phone_number: string;
  email: string | null;
  appointment_type: string;
  reason: string;
  preferred_date: string | null;
  preferred_time_window: string | null;
  city: string | null;
  status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
};

export class AppointmentsRepository {
  constructor(private readonly db: D1Database) {}

  async create(
    appointmentId: string,
    input: CreateAppointmentInput,
    nowIso: string,
  ): Promise<void> {
    await this.db
      .prepare(
        `INSERT INTO appointments (
          appointment_id, first_name, last_name, date_of_birth, phone_number,
          email, appointment_type, reason, preferred_date, preferred_time_window,
          city, status, notes, created_at, updated_at, deleted_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)`,
      )
      .bind(
        appointmentId,
        input.first_name,
        input.last_name,
        input.date_of_birth ?? null,
        input.phone_number,
        input.email ?? null,
        input.appointment_type,
        input.reason,
        input.preferred_date ?? null,
        input.preferred_time_window ?? null,
        input.city ?? null,
        "requested",
        input.notes ?? null,
        nowIso,
        nowIso,
      )
      .run();
  }

  async list(filters: {
    phone_number?: string;
    status?: string;
    appointment_type?: string;
  }): Promise<AppointmentRow[]> {
    const clauses = ["deleted_at IS NULL"];
    const bindings: string[] = [];

    if (filters.phone_number) {
      clauses.push("phone_number = ?");
      bindings.push(filters.phone_number);
    }

    if (filters.status) {
      clauses.push("status = ?");
      bindings.push(filters.status);
    }

    if (filters.appointment_type) {
      clauses.push("appointment_type = ?");
      bindings.push(filters.appointment_type);
    }

    const query = `SELECT * FROM appointments WHERE ${clauses.join(" AND ")} ORDER BY created_at DESC`;
    const result = await this.db
      .prepare(query)
      .bind(...bindings)
      .all<AppointmentRow>();
    return result.results ?? [];
  }

  async getById(appointmentId: string): Promise<AppointmentRow | null> {
    const result = await this.db
      .prepare(
        "SELECT * FROM appointments WHERE appointment_id = ? AND deleted_at IS NULL LIMIT 1",
      )
      .bind(appointmentId)
      .first<AppointmentRow>();
    return result ?? null;
  }

  async softDelete(appointmentId: string, nowIso: string): Promise<boolean> {
    const result = await this.db
      .prepare(
        "UPDATE appointments SET deleted_at = ?, updated_at = ? WHERE appointment_id = ? AND deleted_at IS NULL",
      )
      .bind(nowIso, nowIso, appointmentId)
      .run();
    return (result.meta.changes ?? 0) > 0;
  }

  async update(
    appointmentId: string,
    input: UpdateAppointmentInput,
    nowIso: string,
  ): Promise<boolean> {
    const entries = Object.entries(input as Record<string, unknown>);
    const setParts = entries.map(([key]) => `${key} = ?`);
    const values = entries.map(([, value]) => value);
    setParts.push("updated_at = ?");

    const query = `UPDATE appointments SET ${setParts.join(", ")} WHERE appointment_id = ? AND deleted_at IS NULL`;

    const result = await this.db
      .prepare(query)
      .bind(...values, nowIso, appointmentId)
      .run();

    return (result.meta.changes ?? 0) > 0;
  }
}
