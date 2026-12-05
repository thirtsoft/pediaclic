export type EtatVaccinationHistorique =
  | 'A_FAIRE'
  | 'EN_RETARD'
  | 'ADMINISTREE'
  | 'REPORTEE'
  | 'NON_FAITE'
  | 'REFUSEE';

export interface VaccinationPatientHistoriqueResponse {
  uuid: string;
  vaccinationPatientUuid: string;
  ancienEtatUuid: string | null;
  ancienEtatCode: EtatVaccinationHistorique | null;
  ancienEtatLibelle: string | null;
  nouvelEtatUuid: string;
  nouvelEtatCode: EtatVaccinationHistorique;
  nouvelEtatLibelle: string;
  datePrevue: string | null;
  dateAdministration: string | null;
  remarque: string | null;
  dateChangement: string;
  utilisateurUuid: string | null;
}