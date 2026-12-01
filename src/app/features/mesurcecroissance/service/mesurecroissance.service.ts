import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';
import { CreerMesureCroissanceRequest } from '@core/models/mesurecroissance/create-mesure-croissance-request';
import { MesureCroissanceResponse } from '@core/models/mesurecroissance/mesure-croissance-response';
import { ModifierMesureCroissanceRequest } from '@core/models/mesurecroissance/modifier-mesure-croissance-request';

@Injectable({
  providedIn: 'root',
})
export class MesureCroissanceService {

  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/mesures-croissance`;

  creer(request: CreerMesureCroissanceRequest): Observable<MesureCroissanceResponse> {
    return this.http.post<MesureCroissanceResponse>(this.apiUrl, request);
  }

  rechercherParUuid(uuid: string): Observable<MesureCroissanceResponse> {
    return this.http.get<MesureCroissanceResponse>(`${this.apiUrl}/${uuid}`);
  }

  rechercherParPatient(patientUuid: string): Observable<MesureCroissanceResponse[]> {
    return this.http.get<MesureCroissanceResponse[]>(`${this.apiUrl}/patient/${patientUuid}`);
  }

  rechercherDernieresParPatient(patientUuid: string): Observable<MesureCroissanceResponse[]> {
    return this.http.get<MesureCroissanceResponse[]>(`${this.apiUrl}/patient/${patientUuid}/dernieres`);
  }

  modifier(uuid: string, request: ModifierMesureCroissanceRequest): Observable<MesureCroissanceResponse> {
    return this.http.put<MesureCroissanceResponse>(`${this.apiUrl}/${uuid}`, request);
  }

  supprimer(uuid: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${uuid}`);
  }
}