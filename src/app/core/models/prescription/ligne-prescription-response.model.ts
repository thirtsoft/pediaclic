export interface LignePrescriptionResponse {
  uuid: string;
  medicamentUuid: string;
  medicamentNom: string;
  medicamentFormeGalenique: string;
  posologie: string;
  voieAdministration?: string;
  frequence?: string;
  duree?: string;
  quantite?: string;
  instructions?: string;
  recordStatus: string;
}