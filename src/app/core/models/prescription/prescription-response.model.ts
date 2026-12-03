import { LignePrescriptionResponse } from './ligne-prescription-response.model';

export interface PrescriptionResponse {
  uuid: string;
  patientUuid: string;
  consultationUuid: string;
  datePrescription: string;
  lignes: LignePrescriptionResponse[];
  recordStatus: string;
}