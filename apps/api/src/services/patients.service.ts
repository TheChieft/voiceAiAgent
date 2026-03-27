import type {
  CreatePatientInput,
  UpdatePatientInput,
} from "@voice-ai-agent/shared";
import { HttpError } from "../lib/errors";
import { PatientsRepository } from "../repositories/patients.repository";

export class PatientsService {
  private readonly repo: PatientsRepository;

  constructor(db: D1Database) {
    this.repo = new PatientsRepository(db);
  }

  async create(input: CreatePatientInput) {
    const patientId = crypto.randomUUID();
    const nowIso = new Date().toISOString();

    console.info(
      JSON.stringify({
        event: "patient_create_payload",
        patient_id: patientId,
        payload: input,
      }),
    );

    await this.repo.create(patientId, input, nowIso);
    const created = await this.repo.getById(patientId);

    if (!created) {
      console.error(
        JSON.stringify({
          event: "patient_create_outcome",
          patient_id: patientId,
          success: false,
        }),
      );
      throw new HttpError(500, "CREATE_FAILED", "Patient was not persisted");
    }

    console.info(
      JSON.stringify({
        event: "patient_create_outcome",
        patient_id: patientId,
        success: true,
      }),
    );

    return created;
  }

  async list(filters: {
    last_name?: string;
    date_of_birth?: string;
    phone_number?: string;
  }) {
    return this.repo.list(filters);
  }

  async getById(patientId: string) {
    const patient = await this.repo.getById(patientId);
    if (!patient) {
      throw new HttpError(404, "NOT_FOUND", "Patient not found");
    }

    return patient;
  }

  async softDelete(patientId: string) {
    const nowIso = new Date().toISOString();
    const deleted = await this.repo.softDelete(patientId, nowIso);

    console.info(
      JSON.stringify({
        event: "patient_delete_outcome",
        patient_id: patientId,
        success: deleted,
      }),
    );

    if (!deleted) {
      throw new HttpError(404, "NOT_FOUND", "Patient not found");
    }

    return { patient_id: patientId, deleted_at: nowIso };
  }

  async update(patientId: string, input: UpdatePatientInput) {
    const nowIso = new Date().toISOString();

    console.info(
      JSON.stringify({
        event: "patient_update_payload",
        patient_id: patientId,
        payload: input,
      }),
    );

    const updated = await this.repo.update(patientId, input, nowIso);

    console.info(
      JSON.stringify({
        event: "patient_update_outcome",
        patient_id: patientId,
        success: updated,
      }),
    );

    if (!updated) {
      throw new HttpError(404, "NOT_FOUND", "Patient not found");
    }

    const patient = await this.repo.getById(patientId);
    if (!patient) {
      throw new HttpError(404, "NOT_FOUND", "Patient not found");
    }

    return patient;
  }
}
