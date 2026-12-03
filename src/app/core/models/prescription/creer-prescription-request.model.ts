import { CreerLignePrescriptionRequest } from './creer-ligne-prescription-request.model';

export interface CreerPrescriptionRequest {
  patientUuid: string;
  consultationUuid: string;
  datePrescription: string;
  lignes: CreerLignePrescriptionRequest[];
}