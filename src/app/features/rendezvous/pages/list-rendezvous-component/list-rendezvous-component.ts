import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';

import { RendezVousRechercheRequest } from '@core/models/rendezvous/rendezvous-recherche-request';
import { RendezVousResponse } from '@core/models/rendezvous/rendezvous-response';
import { TypeRendezVous } from '@core/models/rendezvous/type-rendez-vous.model';
import { RendezVousService } from '@features/rendezvous/services/rendezvous.service';

@Component({
  selector: 'app-list-rendezvous-component',
  imports: [],
  templateUrl: './list-rendezvous-component.html',
  styleUrl: './list-rendezvous-component.scss',
})
export class ListRendezvousComponent implements OnInit {

  private readonly rendezVousService = inject(RendezVousService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly rendezVous = signal<RendezVousResponse[]>([]);

  readonly loading = signal(false);

  readonly page = signal(0);
  readonly size = signal(10);
  readonly totalElements = signal(0);
  readonly totalPages = signal(0);

  readonly typeRendezVous = signal<TypeRendezVous | null>(null);
  readonly moisRendezVous = signal<number | null>(null);
  readonly anneeRendezVous = signal<number | null>(null);

  readonly typesRendezVous = Object.values(TypeRendezVous);

  readonly moisRendezVousOptions = [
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

  readonly anneesRendezVous = Array.from(
    { length: 10 },
    (_, index) => new Date().getFullYear() - index
  );

  ngOnInit(): void {
    this.chargerRendezVous();
  }

  chargerRendezVous(): void {
    this.loading.set(true);

    const criteria: RendezVousRechercheRequest = {
      typeRendezVous: this.typeRendezVous() ?? undefined,
      mois: this.moisRendezVous() ?? undefined,
      annee: this.anneeRendezVous() ?? undefined,
    };

    this.rendezVousService
      .rechercher(criteria, this.page(), this.size())
      .pipe(
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (response) => {
          const data = response.data;

          this.rendezVous.set(data.content ?? []);
          this.totalElements.set(data.totalElements ?? 0);
          this.totalPages.set(data.totalPages ?? 0);
        },

        error: (error) => {
          console.error(
            'Erreur lors du chargement des rendez-vous',
            error
          );

          this.rendezVous.set([]);
          this.totalElements.set(0);
          this.totalPages.set(0);
        },
      });
  }

  changerTypeRendezVous(value: string): void {
    this.typeRendezVous.set(
      value ? value as TypeRendezVous : null
    );

    this.page.set(0);
    this.chargerRendezVous();
  }

  changerMoisRendezVous(value: string): void {
    this.moisRendezVous.set(
      value ? Number(value) : null
    );

    this.page.set(0);
    this.chargerRendezVous();
  }

  changerAnneeRendezVous(value: string): void {
    this.anneeRendezVous.set(
      value ? Number(value) : null
    );

    this.page.set(0);
    this.chargerRendezVous();
  }

  reinitialiserFiltresRendezVous(): void {
    this.typeRendezVous.set(null);
    this.moisRendezVous.set(null);
    this.anneeRendezVous.set(null);
    this.page.set(0);

    this.chargerRendezVous();
  }

  nouveauRendezVous(): void {
    void this.router.navigate(['/rendezvous/create']);
  }

  consulter(rendezVous: RendezVousResponse): void {
    void this.router.navigate(['/rendezvous/edit', rendezVous.uuid,]);
  }

  pagePrecedente(): void {
    if (this.page() <= 0) {
      return;
    }

    this.page.update(value => value - 1);
    this.chargerRendezVous();
  }

  pageSuivante(): void {
    if (this.page() >= this.totalPages() - 1) {
      return;
    }

    this.page.update(value => value + 1);
    this.chargerRendezVous();
  }

  changerTaillePage(value: string): void {
    const nouvelleTaille = Number(value);

    if (!nouvelleTaille || nouvelleTaille <= 0) {
      return;
    }

    this.size.set(nouvelleTaille);
    this.page.set(0);

    this.chargerRendezVous();
  }

  premiereLigne(): number {
    if (this.totalElements() === 0) {
      return 0;
    }

    return this.page() * this.size() + 1;
  }

  derniereLigne(): number {
    return Math.min(
      (this.page() + 1) * this.size(),
      this.totalElements()
    );
  }

  afficherType(type: TypeRendezVous): string {
    const labels: Record<TypeRendezVous, string> = {
      [TypeRendezVous.CONSULTATION]: 'Consultation',
      [TypeRendezVous.SUIVI]: 'Suivi',
      [TypeRendezVous.VACCINATION]: 'Vaccination',
      [TypeRendezVous.CONTROLE]: 'Contrôle',
      [TypeRendezVous.URGENCE]: 'Urgence',
      [TypeRendezVous.TELECONSULTATION]: 'Téléconsultation',
      [TypeRendezVous.AUTRE]: 'Autre',
    };

    return labels[type] ?? type;
  }

  afficherDate(date: string): string {
    if (!date) {
      return '-';
    }

    const valeur = new Date(date);

    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(valeur);
  }

  afficherHeure(date: string): string {
    if (!date) {
      return '-';
    }

    const valeur = new Date(date);

    return new Intl.DateTimeFormat('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(valeur);
  }

  afficherDuree(dureeMinutes: number): string {
    if (!dureeMinutes) {
      return '-';
    }

    if (dureeMinutes < 60) {
      return `${dureeMinutes} min`;
    }

    const heures = Math.floor(dureeMinutes / 60);
    const minutes = dureeMinutes % 60;

    if (minutes === 0) {
      return `${heures} h`;
    }

    return `${heures} h ${minutes} min`;
  }

  classeEtat(code: string): string {
    switch (code) {
      case 'PROGRAMME':
        return 'status--scheduled';

      case 'CONFIRME':
        return 'status--confirmed';

      case 'EN_ATTENTE':
        return 'status--pending';

      case 'EN_COURS':
        return 'status--progress';

      case 'TERMINE':
        return 'status--completed';

      case 'REPORTE':
        return 'status--postponed';

      case 'ANNULE':
        return 'status--cancelled';

      case 'ABSENT':
      case 'NON_HONORE':
        return 'status--absent';

      case 'REFUSE':
        return 'status--refused';

      default:
        return 'status--default';
    }
  }
}