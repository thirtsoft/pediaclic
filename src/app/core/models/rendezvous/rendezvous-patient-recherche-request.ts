import { TypeRendezVous } from "./type-rendez-vous.model";

export interface RendezVousPatientRechercheRequest {
  etatUuid?: string;
  typeRendezVous?: TypeRendezVous;
  mois?: number;
  annee?: number;
}