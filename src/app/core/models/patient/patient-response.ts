import { RecordStatus } from "@core/shared/record-status.model";
import { Sexe } from "./sexe";
import { RelationParentPatientResponse } from "./relation-parent-patient-response";
import { GroupeSanguin } from "./groupe-sanguin";
import { StatutPatient } from "./status-patient";

export interface PatientResponse {
  uuid: string;
  nom: string;
  prenom: string;
  dateNaissance: string;
  sexe: Sexe;
  poidsNaissanceKg: number | null;
  groupeSanguin: GroupeSanguin | null;
  statutSuivi: StatutPatient;
  dateChangementStatut: string | null;
  motifStatut: string | null;
  allergies: string[];
  antecedentsNeonataux: string[];
  recordStatus: RecordStatus;
  parents: RelationParentPatientResponse[];
  photoUrl?: string;
}