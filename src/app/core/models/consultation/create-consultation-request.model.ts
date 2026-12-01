import { TypeConsultation } from "./type-consultation.model";

export interface CreerConsultationRequest {
  patientUuid: string;
  rendezVousUuid?: string | null;

  dateConsultation: string;
  typeConsultation: TypeConsultation;
  motif: string;

  anamnese?: string | null;
  examenClinique?: string | null;
  diagnostic?: string | null;
  conduiteATenir?: string | null;

  poidsKg?: number | null;
  tailleCm?: number | null;
  perimetreCranienCm?: number | null;
  temperatureCelsius?: number | null;
}