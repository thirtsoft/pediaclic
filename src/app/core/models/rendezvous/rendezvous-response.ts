import { TypeRendezVous } from "./type-rendez-vous.model";

export interface RendezVousResponse {
  uuid: string;
  patientUuid: string;
  medecinUuid: string;
  dateHeureDebut: string;
  dateHeureFin: string;
  dureeMinutes: number;
  typeRendezVous: TypeRendezVous;
  motif: string;
  note?: string;
  etatUuid: string;
  etatCode: string;
  etatLibelle: string;
}