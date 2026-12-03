import { ModifierLignePrescriptionRequest } from './modifier-ligne-prescription-request.model';

export interface ModifierPrescriptionRequest {
  datePrescription: string;
  lignes: ModifierLignePrescriptionRequest[];
}