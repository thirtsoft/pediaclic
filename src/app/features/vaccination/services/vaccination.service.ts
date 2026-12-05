import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core'; import { VaccinationPatientHistoriqueResponse } from '@core/models/vaccination/vaccination-patient-historique-response.model';
import { CreerVaccinationPatientRequest, ModifierVaccinationPatientRequest, VaccinationPatientResponse } from '@core/models/vaccination/vaccination.model';
;
import { environment } from '@env/environment';
import { Observable } from 'rxjs';


@Injectable({
  providedIn: 'root'
})
export class VaccinationService {

  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/vaccinations`;

  creer(request: CreerVaccinationPatientRequest): Observable<VaccinationPatientResponse> {
    return this.http.post<VaccinationPatientResponse>(this.apiUrl, request);
  }

  modifier(uuid: string, request: ModifierVaccinationPatientRequest): Observable<VaccinationPatientResponse> {
    return this.http.put<VaccinationPatientResponse>(`${this.apiUrl}/${uuid}`, request);
  }

  rechercherParUuid(uuid: string): Observable<VaccinationPatientResponse> {
    return this.http.get<VaccinationPatientResponse>(`${this.apiUrl}/${uuid}`);
  }

  rechercherParPatient(patientUuid: string): Observable<VaccinationPatientResponse[]> {
    return this.http.get<VaccinationPatientResponse[]>(`${this.apiUrl}/patient/${patientUuid}`);
  }

  rechercherHistorique(vaccinationUuid: string): Observable<VaccinationPatientHistoriqueResponse[]> {
    return this.http.get<VaccinationPatientHistoriqueResponse[]>(
      `${this.apiUrl}/${vaccinationUuid}/historique`);
  }
}