import { RecordStatus } from "@core/shared/record-status.model";
import { StatutConsultation } from "./statut-consultation.model";
import { TypeConsultation } from "./type-consultation.model";

export interface ConsultationResponse {
  uuid: string;

  patientUuid: string;
  medecinUuid: string;
  rendezVousUuid?: string | null;

  dateConsultation: string;

  typeConsultation: TypeConsultation;
  statut: StatutConsultation;

  motif: string;

  anamnese?: string | null;
  examenClinique?: string | null;
  diagnostic?: string | null;
  conduiteATenir?: string | null;

  poidsKg?: number | null;
  tailleCm?: number | null;
  perimetreCranienCm?: number | null;
  temperatureCelsius?: number | null;

  recordStatus: RecordStatus;
}