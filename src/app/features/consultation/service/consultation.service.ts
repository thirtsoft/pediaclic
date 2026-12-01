import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { ConsultationListeResponse } from '@core/models/consultation/consultation-list-response.model';
import { ConsultationRechercheRequest } from '@core/models/consultation/consultation-recherche-request.model';
import { ConsultationResponse } from '@core/models/consultation/consultation-response.model';
import { CreerConsultationRequest } from '@core/models/consultation/create-consultation-request.model';
import { ModifierConsultationRequest } from '@core/models/consultation/modifier-consultation-request.model';
import { StatutConsultation } from '@core/models/consultation/statut-consultation.model';
import { PageResponse } from '@core/shared/page-response.model';
import { ResponseVO } from '@core/shared/response-vo.model';
import { environment } from '@env/environment';
import { ConsultationPatientRechercheRequest } from '@core/models/consultation/consultation-patient-recherche-request.model';


@Injectable({
  providedIn: 'root',
})
export class ConsultationService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = `${environment.apiUrl}/consultations`;


  rechercherParPatientParPage(request: ConsultationPatientRechercheRequest, page: number, size: number): Observable<ResponseVO<PageResponse<ConsultationListeResponse>>>{
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.post<ResponseVO<PageResponse<ConsultationListeResponse>>>(
      `${this.apiUrl}/patient/search/page`, request, { params }
    );
  }

  rechercher(criteria: ConsultationRechercheRequest, page = 0, size = 10): Observable<ResponseVO<PageResponse<ConsultationListeResponse>>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.post<ResponseVO<PageResponse<ConsultationListeResponse>>>(
      `${this.apiUrl}/search/page`, criteria, { params }
    );
  }

  rechercherDernieresParPatient(patientUuid: string): Observable<ConsultationListeResponse[]> {
    return this.http.get<ConsultationListeResponse[]>(`${this.apiUrl}/patient/${patientUuid}/dernieres`);
  }

  rechercherParPatient(patientUuid: string): Observable<ConsultationListeResponse[]> {
    return this.http.get<ConsultationListeResponse[]>(`${this.apiUrl}/patient/${patientUuid}`);
  }

  rechercherParPatientEtStatut(patientUuid: string, statut: StatutConsultation): Observable<ConsultationListeResponse[]> {
    return this.http.get<ConsultationListeResponse[]>(`${this.apiUrl}/patient/${patientUuid}/statut/${statut}`);
  }

  rechercherParMedecin(): Observable<ConsultationListeResponse[]> {
    return this.http.get<ConsultationListeResponse[]>(`${this.apiUrl}/medecin`);
  }

  rechercherParUuid(uuid: string): Observable<ConsultationResponse> {
    return this.http.get<ConsultationResponse>(`${this.apiUrl}/${uuid}`);
  }

  demarrer(request: CreerConsultationRequest): Observable<ConsultationResponse> {
    return this.http.post<ConsultationResponse>(`${this.apiUrl}/demarrer`, request);
  }

  modifier(uuid: string, request: ModifierConsultationRequest): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${uuid}`, request);
  }

  terminer(uuid: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/${uuid}/terminer`, null);
  }

  annuler(uuid: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/${uuid}/annuler`, null);
  }

  supprimer(uuid: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${uuid}`);
  }
}