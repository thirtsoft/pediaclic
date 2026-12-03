import { TypeRendezVous } from "./type-rendez-vous.model";

export interface RendezVousRechercheRequest {
  etatUuid?: string;
  medecinUuid?: string;
  typeRendezVous?: TypeRendezVous;
  mois?: number;
  annee?: number;
}