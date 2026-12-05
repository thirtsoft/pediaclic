import { CategorieVaccin } from "./categorie-vaccin";
import { UniteAge } from "./unit-age";

export interface CreerVaccinReferentielRequest {
  uuid: string;
  code: string;
  libelle: string;
  numeroDose: number;
  ordre: number;
  ageRecommande: number;
  versionCalendrier: string;
  categorie: CategorieVaccin;
  uniteAge: UniteAge;
  dateDebutApplication: string;
  dateFinApplication: string;
  genereAutomatiquement: boolean;
}