import { RecordStatus } from '@core/shared/record-status.model';

export interface MesureCroissanceResponse {
  uuid: string;
  patientUuid: string;
  dateMesure: string;
  poidsKg?: number | null;
  tailleCm?: number | null;
  perimetreCranienCm?: number | null;
  recordStatus: RecordStatus;
}