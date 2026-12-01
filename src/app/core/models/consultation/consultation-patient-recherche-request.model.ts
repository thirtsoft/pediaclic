import { StatutConsultation } from "./statut-consultation.model";
import { TypeConsultation } from "./type-consultation.model";

export interface ConsultationPatientRechercheRequest {
  patientUuid: string;
  typeConsultation?: TypeConsultation;
  statutConsultation?: StatutConsultation;
  annee?: number;
  mois?: number;
}