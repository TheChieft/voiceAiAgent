import type { CreatePatientInput, UpdatePatientInput } from "@voice-ai-agent/shared";

export type PatientRow = {
  patient_id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  sex: string;
  phone_number: string;
  address_line_1: string;
  city: string;
  state: string;
  zip_code: string;
  email: string | null;
  address_line_2: string | null;
  insurance_provider: string | null;
  insurance_member_id: string | null;
  preferred_language: string | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
};

export class PatientsRepository {
  constructor(private readonly db: D1Database) {}

  async create(patientId: string, input: CreatePatientInput, nowIso: string): Promise<void> {
    await this.db
      .prepare(
        `INSERT INTO patients (
          patient_id, first_name, last_name, date_of_birth, sex, phone_number,
          address_line_1, city, state, zip_code,
          email, address_line_2, insurance_provider, insurance_member_id,
          preferred_language, emergency_contact_name, emergency_contact_phone,
          created_at, updated_at, deleted_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)`
      )
      .bind(
        patientId,
        input.first_name,
        input.last_name,
        input.date_of_birth,
        input.sex,
        input.phone_number,
        input.address_line_1,
        input.city,
        input.state,
        input.zip_code,
        input.email ?? null,
        input.address_line_2 ?? null,
        input.insurance_provider ?? null,
        input.insurance_member_id ?? null,
        input.preferred_language ?? null,
        input.emergency_contact_name ?? null,
        input.emergency_contact_phone ?? null,
        nowIso,
        nowIso
      )
      .run();
  }

  async list(filters: { last_name?: string; date_of_birth?: string; phone_number?: string }): Promise<PatientRow[]> {
    const clauses = ["deleted_at IS NULL"];
    const bindings: string[] = [];

    if (filters.last_name) {
      clauses.push("last_name = ?");
      bindings.push(filters.last_name);
    }

    if (filters.date_of_birth) {
      clauses.push("date_of_birth = ?");
      bindings.push(filters.date_of_birth);
    }

    if (filters.phone_number) {
      clauses.push("phone_number = ?");
      bindings.push(filters.phone_number);
    }

    const query = `SELECT * FROM patients WHERE ${clauses.join(" AND ")} ORDER BY created_at DESC`;
    const result = await this.db.prepare(query).bind(...bindings).all<PatientRow>();
    return result.results ?? [];
  }

  async getById(patientId: string): Promise<PatientRow | null> {
    const result = await this.db
      .prepare("SELECT * FROM patients WHERE patient_id = ? AND deleted_at IS NULL LIMIT 1")
      .bind(patientId)
      .first<PatientRow>();
    return result ?? null;
  }

  async softDelete(patientId: string, nowIso: string): Promise<boolean> {
    const result = await this.db
      .prepare("UPDATE patients SET deleted_at = ?, updated_at = ? WHERE patient_id = ? AND deleted_at IS NULL")
      .bind(nowIso, nowIso, patientId)
      .run();
    return (result.meta.changes ?? 0) > 0;
  }

  async update(patientId: string, input: UpdatePatientInput, nowIso: string): Promise<boolean> {
    const entries = Object.entries(input);
    const setParts = entries.map(([key]) => `${key} = ?`);
    const values = entries.map(([, value]) => value);
    setParts.push("updated_at = ?");

    const query = `UPDATE patients SET ${setParts.join(", ")} WHERE patient_id = ? AND deleted_at IS NULL`;

    const result = await this.db
      .prepare(query)
      .bind(...values, nowIso, patientId)
      .run();

    return (result.meta.changes ?? 0) > 0;
  }
}
