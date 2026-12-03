import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '@env/environment';
import { PageResponse } from '@core/shared/page-response.model';
import { CreerPrescriptionRequest } from '@core/models/prescription/creer-prescription-request.model';
import { PrescriptionResponse } from '@core/models/prescription/prescription-response.model';
import { ModifierPrescriptionRequest } from '@core/models/prescription/modifier-prescription-request.model';


@Injectable({
  providedIn: 'root'
})
export class PrescriptionService {

  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/prescriptions`;

  creer(request: CreerPrescriptionRequest): Observable<PrescriptionResponse> {
    return this.http.post<PrescriptionResponse>(this.apiUrl, request);
  }

  rechercherParUuid(uuid: string): Observable<PrescriptionResponse> {
    return this.http.get<PrescriptionResponse>(`${this.apiUrl}/${uuid}`);
  }

  rechercherParPatient(patientUuid: string, page = 0, size = 20, sort = 'datePrescription,desc'): Observable<PageResponse<PrescriptionResponse>> {
    const params = new HttpParams().set('page', page).set('size', size).set('sort', sort);
    return this.http.get<PageResponse<PrescriptionResponse>>(`${this.apiUrl}/patient/${patientUuid}`, { params });
  }

  modifier(uuid: string, request: ModifierPrescriptionRequest): Observable<PrescriptionResponse> {
    return this.http.put<PrescriptionResponse>(`${this.apiUrl}/${uuid}`, request);
  }

  supprimer(uuid: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${uuid}`);
  }
}