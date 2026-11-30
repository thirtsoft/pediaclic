import { GroupeSanguin } from './groupe-sanguin';
import { Sexe } from "./sexe";

export interface ModifierPatientRequest {
  nom: string;
  prenom: string;
  dateNaissance: string;
  sexe: Sexe;
  poidsNaissanceKg: number | null;
  groupeSanguin: GroupeSanguin | null;
  allergies: string[];
  antecedentsNeonataux: string[];
}