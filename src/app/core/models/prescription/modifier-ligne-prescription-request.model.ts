export interface ModifierLignePrescriptionRequest {
  medicamentUuid: string;
  posologie: string;
  voieAdministration?: string;
  frequence?: string;
  duree?: string;
  quantite?: string;
  instructions?: string;
}