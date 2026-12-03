export interface LignePrescriptionResponse {
  uuid: string;
  medicamentUuid: string;
  posologie: string;
  voieAdministration?: string;
  frequence?: string;
  duree?: string;
  quantite?: string;
  instructions?: string;
  recordStatus: string;
}