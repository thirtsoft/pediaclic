import { StatutConsultation } from "./statut-consultation.model";
import { TypeConsultation } from "./type-consultation.model";

export interface ConsultationRechercheRequest {
  typeConsultation?: TypeConsultation | null;
  statutConsultation?: StatutConsultation | null;
  mois?: number | null;
  annee?: number | null;
}