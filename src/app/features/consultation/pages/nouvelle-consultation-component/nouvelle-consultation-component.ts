import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { StatutConsultation } from '@core/models/consultation/statut-consultation.model';
import { TypeConsultation } from '@core/models/consultation/type-consultation.model';
import { PatientResponse } from '@core/models/patient/patient-response';
import { ConsultationService } from '@features/consultation/service/consultation.service';
import { PatientService } from '@features/patient/services/patient.service';
import { finalize } from 'rxjs';

type ConsultationTab =
  | 'consultation'
  | 'actions'
  | 'historique'
  | 'notes';

type ActionType =
  | 'prescription'
  | 'vaccination'
  | 'croissance'
  | 'examen'
  | 'rendez-vous'
  | 'orientation';

interface MedicalAction {
  id: number;
  type: ActionType;
  title: string;
  description: string;
  status: string;
  date: string;
}

interface ConsultationHistoryItem {
  time: string;
  title: string;
  description: string;
}

interface ConsultationNote {
  id: number;
  content: string;
  date: string;
  author: string;
}

@Component({
  selector: 'app-nouvelle-consultation-component',
  standalone: true,
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './nouvelle-consultation-component.html',
  styleUrl: './nouvelle-consultation-component.scss',
})
export class NouvelleConsultationComponent {

  private readonly fb = new FormBuilder();
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly consultationService = inject(ConsultationService);
  private readonly patientService = inject(PatientService);

  readonly activeTab = signal<ConsultationTab>('consultation');

  readonly consultationStatus = signal<StatutConsultation>(StatutConsultation.EN_COURS);

  readonly selectedAction = signal<ActionType | null>(null);

  readonly isSaving = signal(false);

  readonly consultationUuid = signal<string | null>(null);

  readonly patientUuid = signal<string | null>(null);

  readonly successMessage = signal<string | null>(null);

  readonly patient = signal<PatientResponse | null>(null);

  readonly typeConsutation = TypeConsultation;

  readonly consultationForm = this.fb.group({
    dateConsultation: [this.getCurrentDateTime(), Validators.required],
    typeConsultation: this.fb.control<TypeConsultation | null>(null, Validators.required),
    motif: ['', [Validators.required, Validators.maxLength(250)],],
    anamnese: [''],
    examenClinique: [''],
    poidsKg: [null as number | null],
    tailleCm: [null as number | null],
    perimetreCranienCm: [null as number | null],
    temperatureCelsius: [null as number | null],
    diagnostic: [''],
    conduiteATenir: [''],
  });

  readonly actions = signal<MedicalAction[]>([]);

  readonly history = signal<ConsultationHistoryItem[]>([]);

  readonly notes = signal<ConsultationNote[]>([]);

  readonly noteForm = this.fb.group({ content: ['', [Validators.maxLength(1000),]], });

  constructor() {
    const patientUuid = this.route.snapshot.queryParamMap.get('patientUuid');

    if (!patientUuid) {
      console.error('Patient UUID absent de la route.');
      return;
    }

    this.patientUuid.set(patientUuid);

    console.log('Patient UUID de la consultation :', patientUuid);

    this.patientService.getByUuid(patientUuid).subscribe({
      next: (patient) => {
        this.patient.set(patient);
      },
      error: (error) => {
        console.error('Erreur lors du chargement du patient', error);
      }
    });

    this.history.set([
      {
        time: this.getCurrentTime(),
        title: 'Consultation prête',
        description: 'La consultation peut être renseignée.',
      },
    ]);
  }

  getPatientAge(dateNaissance: string | undefined): string {
    if (!dateNaissance) {
      return 'Âge non renseigné';
    }

    const naissance = new Date(dateNaissance);
    const aujourdHui = new Date();

    let annees = aujourdHui.getFullYear() - naissance.getFullYear();
    let mois = aujourdHui.getMonth() - naissance.getMonth();

    if (
      aujourdHui.getDate() < naissance.getDate()
    ) {
      mois--;
    }

    if (mois < 0) {
      annees--;
      mois += 12;
    }

    if (annees === 0) {
      return `${mois} mois`;
    }

    if (mois === 0) {
      return `${annees} an${annees > 1 ? 's' : ''}`;
    }

    return `${annees} an${annees > 1 ? 's' : ''} ${mois} mois`;
  }

  get actionsCount(): number {
    return this.actions().length;
  }

  selectTab(tab: ConsultationTab): void {
    this.activeTab.set(tab);
  }

  openAction(action: ActionType): void {
    this.selectedAction.set(action);
  }

  closeAction(): void {
    this.selectedAction.set(null);
  }

  getActionTitle(action: ActionType): string {
    switch (action) {
      case 'prescription':
        return 'Nouvelle prescription';

      case 'vaccination':
        return 'Nouvelle vaccination';

      case 'croissance':
        return 'Mesure de croissance';

      case 'examen':
        return 'Demande d’examen';

      case 'rendez-vous':
        return 'Rendez-vous de suivi';

      case 'orientation':
        return 'Orientation';

      default:
        return 'Action médicale';
    }
  }

  getActionDescription(action: ActionType): string {
    switch (action) {
      case 'prescription':
        return 'Ajouter une prescription à cette consultation.';

      case 'vaccination':
        return 'Enregistrer une vaccination réalisée ou à prévoir.';

      case 'croissance':
        return 'Enregistrer une nouvelle mesure de croissance.';

      case 'examen':
        return 'Créer une demande d’examen liée à la consultation.';

      case 'rendez-vous':
        return 'Programmer un rendez-vous de suivi.';

      case 'orientation':
        return 'Orienter le patient vers un autre professionnel ou service.';

      default:
        return '';
    }
  }

  addDemoAction(action: ActionType): void {
    const actionAlreadyExists = this.actions().some(item => item.type === action);
    if (actionAlreadyExists) {
      this.selectedAction.set(null);
      return;
    }

    const newAction: MedicalAction = {
      id: Date.now(),
      type: action,
      title: this.getActionTitle(action),
      description: this.getDemoActionDescription(action),
      status: 'Créée',
      date: this.getCurrentDate(),
    };

    this.actions.update(items => [
      ...items,
      newAction,
    ]);

    this.history.update(items => [
      ...items,
      {
        time: this.getCurrentTime(),
        title: `${this.getActionTitle(action)} créée`,
        description: this.getDemoActionDescription(action),
      },
    ]);

    this.selectedAction.set(null);
    this.activeTab.set('actions');
  }

  private getDemoActionDescription(action: ActionType): string {
    switch (action) {
      case 'prescription':
        return 'Prescription ajoutée à la consultation.';

      case 'vaccination':
        return 'Vaccination enregistrée.';

      case 'croissance':
        return 'Nouvelle mesure enregistrée.';

      case 'examen':
        return 'Demande d’examen créée.';

      case 'rendez-vous':
        return 'Rendez-vous de suivi programmé.';

      case 'orientation':
        return 'Orientation ajoutée à la consultation.';

      default:
        return 'Action médicale ajoutée.';
    }
  }

  addNote(): void {
    const content = this.noteForm.controls.content.value?.trim();
    if (!content) {
      return;
    }
    this.notes.update(items => [
      ...items,
      {
        id: Date.now(),
        content,
        date: `${this.getCurrentDate()} à ${this.getCurrentTime()}`,
        author: 'Dr. Diallo',
      },
    ]);

    this.history.update(items => [
      ...items,
      {
        time: this.getCurrentTime(),
        title: 'Note ajoutée',
        description: 'Une note complémentaire a été ajoutée.',
      },
    ]);

    this.noteForm.reset();
  }

  removeNote(noteId: number): void {
    this.notes.update(items => items.filter(note => note.id !== noteId));
  }

  saveDraft(): void {
    if (this.isSaving()) {
      return;
    }

    if (this.consultationForm.invalid) {
      this.consultationForm.markAllAsTouched();
      return;
    }

    const patientUuid = this.patientUuid();

    if (!patientUuid) {
      console.warn('Impossible de sauvegarder : patientUuid absent.');
      return;
    }

    this.isSaving.set(true);
    this.successMessage.set(null);

    const formValue = this.consultationForm.getRawValue();

    if (!this.consultationUuid()) {
      this.consultationService.demarrer({
        patientUuid,
        rendezVousUuid: null,
        dateConsultation: formValue.dateConsultation!,
        typeConsultation: formValue.typeConsultation as any,
        motif: formValue.motif!,
        anamnese: formValue.anamnese || null,
        examenClinique: formValue.examenClinique || null,
        diagnostic: formValue.diagnostic || null,
        conduiteATenir: formValue.conduiteATenir || null,
        poidsKg: formValue.poidsKg,
        tailleCm: formValue.tailleCm,
        perimetreCranienCm: formValue.perimetreCranienCm,
        temperatureCelsius: formValue.temperatureCelsius,
      })
        .pipe(
          finalize(() => this.isSaving.set(false))
        )
        .subscribe({
          next: (consultation) => {
            this.consultationUuid.set(consultation.uuid);
            this.consultationStatus.set(consultation.statut);
            this.successMessage.set('La consultation a été enregistrée avec succès.');
            this.history.update(history => [
              ...history,
              {
                time: this.getCurrentTime(),
                title: 'Consultation enregistrée',
                description: 'Le brouillon de la consultation a été enregistré.',
              },
            ]);
          },
          error: (error) => {
            console.error('Erreur lors de l’enregistrement de la consultation', error);

            this.successMessage.set(null);
          },
        });

      return;
    }

    this.consultationService
      .modifier(this.consultationUuid()!, {
        dateConsultation: formValue.dateConsultation!,
        typeConsultation: formValue.typeConsultation as any,
        motif: formValue.motif!,
        anamnese: formValue.anamnese || null,
        examenClinique: formValue.examenClinique || null,
        diagnostic: formValue.diagnostic || null,
        conduiteATenir: formValue.conduiteATenir || null,
        poidsKg: formValue.poidsKg,
        tailleCm: formValue.tailleCm,
        perimetreCranienCm: formValue.perimetreCranienCm,
        temperatureCelsius: formValue.temperatureCelsius,
      })
      .pipe(
        finalize(() => this.isSaving.set(false))
      )
      .subscribe({
        next: () => {
          this.successMessage.set(
            'La consultation a été mise à jour avec succès.'
          );

          this.history.update(history => [
            ...history,
            {
              time: this.getCurrentTime(),
              title: 'Consultation mise à jour',
              description: 'Les modifications ont été enregistrées.',
            },
          ]);
        },
        error: (error) => {
          console.error(
            'Erreur lors de la mise à jour de la consultation',
            error
          );

          this.successMessage.set(null);
        },
      });
  }

  terminateConsultation(): void {
    if (this.consultationForm.invalid) {
      this.consultationForm.markAllAsTouched();
      this.activeTab.set('consultation');
      return;
    }

    const consultationUuid = this.consultationUuid();

    if (!consultationUuid) {
      this.saveDraftAndTerminate();
      return;
    }

    this.isSaving.set(true);

    this.consultationService.terminer(consultationUuid)
      .subscribe({
        next: () => {
          this.isSaving.set(false);

          this.consultationStatus.set(StatutConsultation.TERMINEE);

          this.history.update(items => [
            ...items,
            {
              time: this.getCurrentTime(),
              title: 'Consultation terminée',
              description: 'La consultation a été finalisée.',
            },
          ]);

          this.showSuccessMessage('Consultation terminée avec succès.');
        },

        error: () => {
          this.isSaving.set(false);
        },
      });
  }

  private saveDraftAndTerminate(): void {
    const patientUuid = this.patientUuid();
    if (!patientUuid) {
      return;
    }

    const formValue = this.consultationForm.getRawValue();

    this.isSaving.set(true);

    this.consultationService.demarrer({
      patientUuid,
      rendezVousUuid: null,
      dateConsultation: formValue.dateConsultation!,
      typeConsultation: formValue.typeConsultation as any,
      motif: formValue.motif!,
      anamnese: formValue.anamnese || null,
      examenClinique: formValue.examenClinique || null,
      diagnostic: formValue.diagnostic || null,
      conduiteATenir: formValue.conduiteATenir || null,
      poidsKg: formValue.poidsKg,
      tailleCm: formValue.tailleCm,
      perimetreCranienCm: formValue.perimetreCranienCm,
      temperatureCelsius: formValue.temperatureCelsius,
    }).subscribe({
      next: consultation => {
        this.consultationUuid.set(consultation.uuid);

        this.consultationService.terminer(consultation.uuid)
          .subscribe({
            next: () => {
              this.isSaving.set(false);
              this.consultationStatus.set(StatutConsultation.TERMINEE);

              this.history.update(items => [
                ...items,
                {
                  time: this.getCurrentTime(),
                  title: 'Consultation terminée',
                  description: 'La consultation a été finalisée.',
                },
              ]);
            },

            error: () => {
              this.isSaving.set(false);
            },
          });
      },

      error: () => {
        this.isSaving.set(false);
      },
    });
  }

  cancelConsultation(): void {
    const consultationUuid = this.consultationUuid();

    if (!consultationUuid) {
      window.history.back();
      return;
    }

    this.consultationService.annuler(consultationUuid)
      .subscribe({
        next: () => {
          void this.router.navigate(['/patient']);
        },
      });
  }

  isFieldInvalid(fieldName: keyof typeof this.consultationForm.controls): boolean {
    const control = this.consultationForm.controls[fieldName];
    return control.invalid && control.touched;
  }

  getCurrentTime(): string {
    return new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', }).format(new Date());
  }

  private getCurrentDate(): string {
    return new Intl.DateTimeFormat('fr-FR').format(new Date());
  }

  private getCurrentDateTime(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  private showSuccessMessage(message: string): void {
    this.successMessage.set(message);
    setTimeout(() => {
      this.successMessage.set(null);
    }, 3000);
  }
}