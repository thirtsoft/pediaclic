import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { ConsultationService } from '@features/consultation/service/consultation.service';
import { ConsultationListeResponse } from '@core/models/consultation/consultation-list-response.model';
import { TypeConsultation } from '@core/models/consultation/type-consultation.model';
import { StatutConsultation } from '@core/models/consultation/statut-consultation.model';
import { ConsultationRechercheRequest } from '@core/models/consultation/consultation-recherche-request.model';

@Component({
  selector: 'app-list-consultation-component',
  standalone: true,
  imports: [],
  templateUrl: './list-consultation-component.html',
  styleUrl: './list-consultation-component.scss',
})
export class ListConsultationComponent implements OnInit {

  private readonly consultationService = inject(ConsultationService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly consultations = signal<ConsultationListeResponse[]>([]);

  readonly loading = signal(false);

  readonly page = signal(0);

  readonly size = signal(10);

  readonly totalElements = signal(0);

  readonly totalPages = signal(0);

  readonly typeConsultation = signal<TypeConsultation | null>(null);

  readonly statutConsultation = signal<StatutConsultation | null>(null);

  readonly mois = signal<number | null>(null);

  readonly annee = signal<number | null>(null);

  readonly typesConsultation = Object.values(TypeConsultation);

  readonly statutsConsultation = Object.values(StatutConsultation);

  readonly moisListe = [
    { value: 1, label: 'Janvier' },
    { value: 2, label: 'Février' },
    { value: 3, label: 'Mars' },
    { value: 4, label: 'Avril' },
    { value: 5, label: 'Mai' },
    { value: 6, label: 'Juin' },
    { value: 7, label: 'Juillet' },
    { value: 8, label: 'Août' },
    { value: 9, label: 'Septembre' },
    { value: 10, label: 'Octobre' },
    { value: 11, label: 'Novembre' },
    { value: 12, label: 'Décembre' },
  ];

  readonly annees = this.genererAnnees();

  ngOnInit(): void {
    this.chargerConsultations();
  }

  chargerConsultations(): void {
    this.loading.set(true);
    const criteria: ConsultationRechercheRequest = {
      typeConsultation: this.typeConsultation(),
      statutConsultation: this.statutConsultation(),
      mois: this.mois(),
      annee: this.annee(),
    };

    this.consultationService
      .rechercher(criteria, this.page(), this.size())
      .pipe(finalize(() => this.loading.set(false)), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          const data = response.data;
          this.consultations.set(data.content);
          this.totalElements.set(data.totalElements);
          this.totalPages.set(data.totalPages);
        },

        error: (error) => {
          console.error('Erreur lors du chargement des consultations', error);
          this.consultations.set([]);
          this.totalElements.set(0);
          this.totalPages.set(0);
        },
      });
  }

  appliquerFiltres(): void {
    this.page.set(0);
    this.chargerConsultations();
  }

  reinitialiserFiltres(): void {
    this.typeConsultation.set(null);
    this.statutConsultation.set(null);
    this.mois.set(null);
    this.annee.set(null);

    this.page.set(0);

    this.chargerConsultations();
  }

  nouvelleConsultation(): void {
    void this.router.navigate(['/consultation/create']);
  }

  consulter(consultation: ConsultationListeResponse): void {
    void this.router.navigate(['/consultation/edit', consultation.uuid,]);
  }

  pagePrecedente(): void {
    if (this.page() <= 0) {
      return;
    }

    this.page.update(value => value - 1);

    this.chargerConsultations();
  }

  pageSuivante(): void {
    if (this.page() >= this.totalPages() - 1) {
      return;
    }

    this.page.update(value => value + 1);

    this.chargerConsultations();
  }

  changerTaillePage(value: string | number): void {
    const nouvelleTaille = Number(value);

    if (!nouvelleTaille || nouvelleTaille <= 0) {
      return;
    }

    this.size.set(nouvelleTaille);
    this.page.set(0);

    this.chargerConsultations();
  }

  premiereLigne(): number {
    if (this.totalElements() === 0) {
      return 0;
    }

    return this.page() * this.size() + 1;
  }

  derniereLigne(): number {
    return Math.min((this.page() + 1) * this.size(), this.totalElements());
  }

  afficherType(type: TypeConsultation): string {
    const labels: Record<TypeConsultation, string> = {
      [TypeConsultation.PREMIERE_CONSULTATION]: 'Première consultation',
      [TypeConsultation.SUIVI]: 'Suivi',
      [TypeConsultation.URGENCE]: 'Urgence',
      [TypeConsultation.PREVENTIVE]: 'Préventive',
      [TypeConsultation.TELECONSULTATION]: 'Téléconsultation',
      [TypeConsultation.AUTRE]: 'Autre',
    };
    return labels[type];
  }

  afficherStatut(statut: StatutConsultation): string {
    const labels: Record<StatutConsultation, string> = {
      [StatutConsultation.EN_COURS]: 'En cours',
      [StatutConsultation.TERMINEE]: 'Terminée',
      [StatutConsultation.ANNULEE]: 'Annulée',
    };
    return labels[statut];
  }

  afficherDate(date: string): string {
    if (!date) {
      return '-';
    }

    const valeur = new Date(date);

    return new Intl.DateTimeFormat(
      'fr-FR',
      {
        day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
      }
    ).format(valeur);
  }

  classeStatut(statut: StatutConsultation): string {
    switch (statut) {
      case StatutConsultation.EN_COURS:
        return 'status--progress';

      case StatutConsultation.TERMINEE:
        return 'status--completed';

      case StatutConsultation.ANNULEE:
        return 'status--cancelled';

      default:
        return '';
    }
  }

  private genererAnnees(): number[] {
    const anneeCourante = new Date().getFullYear();
    return Array.from({ length: 11 }, (_, index) => anneeCourante - index);
  }
}