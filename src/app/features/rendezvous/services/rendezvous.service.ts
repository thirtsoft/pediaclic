import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { RendezVousCreateRequest } from '@core/models/rendezvous/rendezvous-create-request';
import { RendezVousPatientRechercheRequest } from '@core/models/rendezvous/rendezvous-patient-recherche-request';
import { RendezVousRechercheRequest } from '@core/models/rendezvous/rendezvous-recherche-request';
import { RendezVousResponse } from '@core/models/rendezvous/rendezvous-response';
import { RendezVousUpdateRequest } from '@core/models/rendezvous/rendezvous-update-request';
import { PageResponse } from '@core/shared/page-response.model';
import { ResponseVO } from '@core/shared/response-vo.model';
import { environment } from '@env/environment';
import { Observable } from 'rxjs';


@Injectable({
  providedIn: 'root'
})
export class RendezVousService {

  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/rendez-vous`;

  creer(request: RendezVousCreateRequest): Observable<RendezVousResponse> {
    return this.http.post<RendezVousResponse>(this.apiUrl, request);
  }

  rechercherParUuid(uuid: string): Observable<RendezVousResponse> {
    return this.http.get<RendezVousResponse>(`${this.apiUrl}/${uuid}`);
  }

  modifier(uuid: string, request: RendezVousUpdateRequest): Observable<RendezVousResponse> {
    return this.http.put<RendezVousResponse>(`${this.apiUrl}/${uuid}`, request);
  }

  rechercher(request: RendezVousRechercheRequest, page: number, size: number): Observable<ResponseVO<PageResponse<RendezVousResponse>>> {
    const params = this.buildPageParams(page, size);
    return this.http.post<ResponseVO<PageResponse<RendezVousResponse>>>(
      `${this.apiUrl}/recherche`, this.cleanRequest(request), { params });
  }

  rechercherParPatient(patientUuid: string, request: RendezVousPatientRechercheRequest, page = 0, size = 10): Observable<ResponseVO<PageResponse<RendezVousResponse>>> {
    const params = this.buildPageParams(page, size);
    return this.http.post<ResponseVO<PageResponse<RendezVousResponse>>>(
      `${this.apiUrl}/patient/${patientUuid}/recherche`, this.cleanRequest(request), { params });
  }



  supprimer(uuid: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${uuid}`);
  }

  private buildPageParams(page: number, size: number): HttpParams {
    return new HttpParams().set('page', page).set('size', size);
  }

  private cleanRequest<T extends object>(request: T): Partial<T> {
    return Object.fromEntries(
      Object.entries(request).filter(
        ([, value]) => value !== null && value !== undefined && value !== ''
      )
    ) as Partial<T>;
  }
}