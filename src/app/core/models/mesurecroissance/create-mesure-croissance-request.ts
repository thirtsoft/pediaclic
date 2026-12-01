export interface CreerMesureCroissanceRequest {
  patientUuid: string;
  dateMesure: string;
  poidsKg?: number | null;
  tailleCm?: number | null;
  perimetreCranienCm?: number | null;
}