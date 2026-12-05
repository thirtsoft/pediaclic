export type EtatVaccination =
  | 'A_FAIRE'
  | 'EN_RETARD'
  | 'ADMINISTREE'
  | 'REPORTEE'
  | 'NON_FAITE'
  | 'REFUSEE';


export interface VaccinationPatientResponse {
  uuid: string;
  patientUuid: string;
  vaccinReferentielUuid: string | null;
  nomVaccin: string;
  numeroDose: number | null;
  datePrevue: string;
  dateAdministration: string | null;
  etatUuid: string;
  etatCode: EtatVaccination;
  etatLibelle: string;
  numeroLot: string | null;
  siteInjection: string | null;
  remarque: string | null;
}

export interface CreerVaccinationPatientRequest {
  patientUuid: string;
  vaccinReferentielUuid?: string | null;
  nomVaccin?: string | null;
  numeroDose?: number | null;
  datePrevue: string;
  dateAdministration?: string | null;
  etatUuid: string;
  numeroLot?: string | null;
  siteInjection?: string | null;
  remarque?: string | null;
}

export interface ModifierVaccinationPatientRequest {
  datePrevue: string;
  dateAdministration?: string | null;
  etatUuid: string;
  numeroLot?: string | null;
  siteInjection?: string | null;
  remarque?: string | null;
}