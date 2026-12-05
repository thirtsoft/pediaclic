import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, effect, inject, input, output, signal } from '@angular/core';
import { VaccinationPatientHistoriqueResponse } from '@core/models/vaccination/vaccination-patient-historique-response.model';
import { VaccinationService } from '@features/vaccination/services/vaccination.service';

@Component({
  selector: 'app-vaccination-historique-modal-component',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './vaccination-historique-modal-component.html',
  styleUrl: './vaccination-historique-modal-component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VaccinationHistoriqueModalComponent {

  private readonly vaccinationService = inject(VaccinationService);

  readonly vaccinationUuid = input.required<string>();
  readonly vaccinationNom = input<string>('');

  readonly fermer = output<void>();

  readonly historique = signal<VaccinationPatientHistoriqueResponse[]>([]);

  readonly chargement = signal(false);
  readonly erreur = signal(false);

  constructor() {
    effect(() => {
      const uuid = this.vaccinationUuid();
      if (!uuid) {
        return;
      }
      this.chargerHistorique(uuid);
    });
  }

  private chargerHistorique(vaccinationUuid: string): void {
    this.chargement.set(true);
    this.erreur.set(false);

    this.vaccinationService
      .rechercherHistorique(vaccinationUuid)
      .subscribe({
        next: (historique) => {
          this.historique.set(historique);
          this.chargement.set(false);
        },
        error: (error) => {
          console.error(
            'Erreur lors du chargement de l’historique de vaccination.',
            error
          );

          this.historique.set([]);
          this.erreur.set(true);
          this.chargement.set(false);
        },
      });
  }

  fermerModal(): void {
    this.fermer.emit();
  }

  recharger(): void {
    const uuid = this.vaccinationUuid();
    if (uuid) {
      this.chargerHistorique(uuid);
    }
  }

  getEtatClass(code: string | null): string {
    switch (code) {
      case 'A_FAIRE':
        return 'status--todo';

      case 'EN_RETARD':
        return 'status--late';

      case 'ADMINISTREE':
        return 'status--done';

      case 'REPORTEE':
        return 'status--postponed';

      default:
        return 'status--default';
    }
  }

  getEtatIcon(code: string | null): string {
    switch (code) {
      case 'A_FAIRE':
        return '○';

      case 'EN_RETARD':
        return '!';

      case 'ADMINISTREE':
        return '✓';

      case 'REPORTEE':
        return '↻';

      default:
        return '•';
    }
  }
}
