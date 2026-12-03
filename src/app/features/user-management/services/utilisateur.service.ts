import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { CreerMedicamentRequest } from '@core/models/referentiel/creer-medicament-request.model';
import { MedicamentResponse } from '@core/models/referentiel/medicament-response.model';
import { ModifierMedicamentRequest } from '@core/models/referentiel/modifier-medicament-request.model';
import { MedecinResponse } from '@core/models/user-manegment/medecin-response';
import { PageResponse } from '@core/shared/page-response.model';
import { environment } from '@env/environment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UtilisateurService {

  private readonly http = inject(HttpClient);

  private readonly baseUrl = `${environment.apiUrl}/utilisateurs`;


  private readonly apiUrlMedicament = `${this.baseUrl}/medicaments`;

  afficherLesMedecins(): Observable<MedecinResponse[]> {
    return this.http.get<MedecinResponse[]>(`${this.baseUrl}/medecins`);
  }

  creer(request: CreerMedicamentRequest): Observable<MedicamentResponse> {
    return this.http.post<MedicamentResponse>(this.apiUrlMedicament, request);
  }

  rechercherParUuid(uuid: string): Observable<MedicamentResponse> {
    return this.http.get<MedicamentResponse>(`${this.apiUrlMedicament}/${uuid}`);
  }

  rechercher(recherche?: string, page = 0, size = 20, sort = 'nom,asc'): Observable<PageResponse<MedicamentResponse>> {
    let params = new HttpParams().set('page', page).set('size', size).set('sort', sort);
    if (recherche?.trim()) {
      params = params.set('recherche', recherche.trim());
    }
    return this.http.get<PageResponse<MedicamentResponse>>(this.apiUrlMedicament, { params });
  }

  modifier(uuid: string, request: ModifierMedicamentRequest): Observable<MedicamentResponse> {
    return this.http.put<MedicamentResponse>(`${this.apiUrlMedicament}/${uuid}`, request);
  }

  supprimer(uuid: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrlMedicament}/${uuid}`);
  }
}