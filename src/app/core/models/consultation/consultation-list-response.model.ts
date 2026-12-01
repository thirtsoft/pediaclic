import { RecordStatus } from "@core/shared/record-status.model";
import { StatutConsultation } from "./statut-consultation.model";
import { TypeConsultation } from "./type-consultation.model";

export interface ConsultationListeResponse {
  uuid: string;

  dateConsultation: string;

  typeConsultation: TypeConsultation;
  motif: string;

  statutConsultation: StatutConsultation;

  recordStatus: RecordStatus;
}