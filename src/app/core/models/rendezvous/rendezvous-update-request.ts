import { TypeRendezVous } from "./type-rendez-vous.model";

export interface RendezVousUpdateRequest {
  patientUuid: string;
  medecinUuid?: string;
  dateHeureDebut: string;
  dureeMinutes: number;
  typeRendezVous: TypeRendezVous;
  motif: string;
  note?: string;
}