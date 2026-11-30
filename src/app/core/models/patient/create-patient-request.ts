import { CreerParentPatientRequest } from "./create-parent-patient-request";
import { GroupeSanguin } from "./groupe-sanguin";
import { Sexe } from "./sexe";
export interface CreerPatientRequest {
  nom: string;
  prenom: string;
  dateNaissance: string;
  sexe: Sexe;
  poidsNaissanceKg: number | null;
  groupeSanguin: GroupeSanguin | null;
  statutSuivi: 'ACTIF' | 'INACTIF' | 'TRANSFERE' | 'DECES' | null;
  dateChangementStatut: string | null;
  motifStatut: string | null;
  allergies: string[];
  antecedentsNeonataux: string[];
  parents: CreerParentPatientRequest[];
}