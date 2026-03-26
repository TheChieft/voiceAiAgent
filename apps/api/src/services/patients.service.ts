import type { CreatePatientInput, UpdatePatientInput } from "@voice-ai-agent/shared";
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

    await this.repo.create(patientId, input, nowIso);
    const created = await this.repo.getById(patientId);

    if (!created) {
      throw new HttpError(500, "CREATE_FAILED", "Patient was not persisted");
    }

    return created;
  }

  async list(filters: { last_name?: string; date_of_birth?: string; phone_number?: string }) {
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

    if (!deleted) {
      throw new HttpError(404, "NOT_FOUND", "Patient not found");
    }

    return { patient_id: patientId, deleted_at: nowIso };
  }

  async update(patientId: string, input: UpdatePatientInput) {
    const nowIso = new Date().toISOString();
    const updated = await this.repo.update(patientId, input, nowIso);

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
