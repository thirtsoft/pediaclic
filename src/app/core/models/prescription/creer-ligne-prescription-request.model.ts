export interface CreerLignePrescriptionRequest {
  medicamentUuid: string;
  posologie: string;
  voieAdministration?: string;
  frequence?: string;
  duree?: string;
  quantite?: string;
  instructions?: string;
}