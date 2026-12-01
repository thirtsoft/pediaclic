import { TypeConsultation } from "./type-consultation.model";

export interface ModifierConsultationRequest {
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