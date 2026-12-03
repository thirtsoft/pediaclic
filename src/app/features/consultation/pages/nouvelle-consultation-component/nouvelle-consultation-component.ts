import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';

import { StatutConsultation } from '@core/models/consultation/statut-consultation.model';
import { TypeConsultation } from '@core/models/consultation/type-consultation.model';
import { PatientResponse } from '@core/models/patient/patient-response';

import { CreerLignePrescriptionRequest } from '@core/models/prescription/creer-ligne-prescription-request.model';
import { CreerPrescriptionRequest } from '@core/models/prescription/creer-prescription-request.model';
import { ModifierLignePrescriptionRequest } from '@core/models/prescription/modifier-ligne-prescription-request.model';
import { ModifierPrescriptionRequest } from '@core/models/prescription/modifier-prescription-request.model';
import { PrescriptionResponse } from '@core/models/prescription/prescription-response.model';

import { MedicamentResponse } from '@core/models/referentiel/medicament-response.model';

import { ConsultationService } from '@features/consultation/service/consultation.service';
import { PatientService } from '@features/patient/services/patient.service';
import { PrescriptionService } from '@features/prescription/services/prescription.service';
import { ReferentielService } from '@features/referentiel/services/referentiel.service';

type ConsultationTab =
  | 'consultation'
  | 'actions'
  | 'prescription'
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

interface PrescriptionLineForm {
  medicamentUuid: string;
  posologie: string;
  voieAdministration: string;
  frequence: string;
  duree: string;
  quantite: string;
  instructions: string;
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
  private readonly prescriptionService = inject(PrescriptionService);
  private readonly medicamentService = inject(ReferentielService);

  readonly activeTab = signal<ConsultationTab>('consultation');

  readonly consultationStatus = signal<StatutConsultation>(
    StatutConsultation.EN_COURS
  );

  readonly selectedAction = signal<ActionType | null>(null);

  readonly isSaving = signal(false);

  readonly isSavingPrescription = signal(false);

  readonly consultationUuid = signal<string | null>(null);

  readonly patientUuid = signal<string | null>(null);

  readonly successMessage = signal<string | null>(null);

  readonly patient = signal<PatientResponse | null>(null);

  readonly typeConsutation = TypeConsultation;

  readonly actions = signal<MedicalAction[]>([]);

  readonly history = signal<ConsultationHistoryItem[]>([]);

  readonly notes = signal<ConsultationNote[]>([]);

  readonly medicaments = signal<MedicamentResponse[]>([]);

  readonly prescription = signal<PrescriptionResponse | null>(null);

  readonly prescriptionLines = signal<PrescriptionLineForm[]>([]);

  readonly prescriptionDirty = signal(false);

  readonly medicamentSearchTerms = signal<Record<number, string>>({});

  readonly consultationForm = this.fb.group({
    dateConsultation: [
      this.getCurrentDateTime(),
      Validators.required,
    ],

    typeConsultation: this.fb.control<TypeConsultation | null>(
      null,
      Validators.required
    ),

    motif: [
      '',
      [
        Validators.required,
        Validators.maxLength(250),
      ],
    ],

    anamnese: [''],

    examenClinique: [''],

    poidsKg: [null as number | null],

    tailleCm: [null as number | null],

    perimetreCranienCm: [null as number | null],

    temperatureCelsius: [null as number | null],

    diagnostic: [''],

    conduiteATenir: [''],
  });

  readonly noteForm = this.fb.group({
    content: [
      '',
      [
        Validators.maxLength(1000),
      ],
    ],
  });

  constructor() {
    const patientUuid =
      this.route.snapshot.queryParamMap.get('patientUuid');

    if (!patientUuid) {
      console.error('Patient UUID absent de la route.');
      return;
    }

    this.patientUuid.set(patientUuid);

    this.patientService.getByUuid(patientUuid).subscribe({
      next: patient => {
        this.patient.set(patient);
      },

      error: error => {
        console.error(
          'Erreur lors du chargement du patient',
          error
        );
      },
    });

    this.consultationForm.controls.typeConsultation.valueChanges
      .subscribe(() => {
        // Les suggestions sont calculées directement par getSuggestedActions().
      });

    this.chargerMedicaments();

    this.history.set([
      {
        time: this.getCurrentTime(),
        title: 'Consultation prête',
        description:
          'La consultation peut être renseignée.',
      },
    ]);
  }

  // ---------------------------------------------------------------------------
  // PATIENT
  // ---------------------------------------------------------------------------

  getPatientAge(dateNaissance: string | undefined): string {
    if (!dateNaissance) {
      return 'Âge non renseigné';
    }

    const naissance = new Date(dateNaissance);
    const aujourdHui = new Date();

    let annees =
      aujourdHui.getFullYear() -
      naissance.getFullYear();

    let mois =
      aujourdHui.getMonth() -
      naissance.getMonth();

    if (
      aujourdHui.getDate() <
      naissance.getDate()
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

  // ---------------------------------------------------------------------------
  // ONGLETS
  // ---------------------------------------------------------------------------

  get actionsCount(): number {
    return this.actions().length;
  }

  selectTab(tab: ConsultationTab): void {
    if (tab === 'prescription') {
      this.ouvrirPrescription();
      return;
    }

    this.activeTab.set(tab);
  }

  // ---------------------------------------------------------------------------
  // SUGGESTIONS D'OPERATIONS
  // ---------------------------------------------------------------------------

  getSuggestedActions(): ActionType[] {
    const type =
      this.consultationForm.controls.typeConsultation.value;

    if (!type) {
      return [];
    }

    switch (type) {
      case TypeConsultation.PREMIERE_CONSULTATION:
        return [
          'croissance',
          'examen',
          'prescription',
          'vaccination',
          'rendez-vous',
          'orientation',
        ];

      case TypeConsultation.SUIVI:
        return [
          'croissance',
          'examen',
          'prescription',
          'rendez-vous',
        ];

      case TypeConsultation.URGENCE:
        return [
          'examen',
          'prescription',
          'orientation',
          'rendez-vous',
        ];

      case TypeConsultation.PREVENTIVE:
        return [
          'croissance',
          'vaccination',
          'examen',
          'rendez-vous',
        ];

      case TypeConsultation.TELECONSULTATION:
        return [
          'prescription',
          'orientation',
          'rendez-vous',
        ];

      case TypeConsultation.AUTRE:
        return [
          'prescription',
          'examen',
          'rendez-vous',
          'orientation',
        ];

      default:
        return [];
    }
  }

  isActionSuggested(action: ActionType): boolean {
    return this.getSuggestedActions().includes(action);
  }

  getSuggestedActionLabel(action: ActionType): string {
    return this.getActionTitle(action);
  }

  // ---------------------------------------------------------------------------
  // ACTIONS
  // ---------------------------------------------------------------------------

  openAction(action: ActionType): void {
    if (action === 'prescription') {
      this.ouvrirPrescription();
      return;
    }

    this.selectedAction.set(action);
  }

  closeAction(): void {
    this.selectedAction.set(null);
  }

  getActionTitle(action: ActionType): string {
    switch (action) {
      case 'prescription':
        return 'Prescription';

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
        return 'Créer une ordonnance liée à cette consultation.';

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
    if (action === 'prescription') {
      this.ouvrirPrescription();
      return;
    }

    const actionAlreadyExists =
      this.actions().some(
        item => item.type === action
      );

    if (actionAlreadyExists) {
      this.selectedAction.set(null);
      return;
    }

    const newAction: MedicalAction = {
      id: Date.now(),
      type: action,
      title: this.getActionTitle(action),
      description:
        this.getDemoActionDescription(action),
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
        title:
          `${this.getActionTitle(action)} créée`,
        description:
          this.getDemoActionDescription(action),
      },
    ]);

    this.selectedAction.set(null);
    this.activeTab.set('actions');
  }

  private getDemoActionDescription(
    action: ActionType
  ): string {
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

  // ---------------------------------------------------------------------------
  // MEDICAMENTS
  // ---------------------------------------------------------------------------

  private chargerMedicaments(): void {
    this.medicamentService
      .rechercher(
        undefined,
        0,
        100,
        'nom,asc'
      )
      .subscribe({
        next: response => {
          this.medicaments.set(
            response.content
          );

          if (this.prescription()) {
            this.initialiserRechercheMedicaments(
              this.prescriptionLines()
            );
          }
        },

        error: error => {
          console.error(
            'Erreur lors du chargement des médicaments',
            error
          );
        },
      });
  }

  getMedicamentSearch(index: number): string {
    return this.medicamentSearchTerms()[index] ?? '';
  }

  setMedicamentSearch(
    index: number,
    value: string
  ): void {
    this.medicamentSearchTerms.update(
      terms => ({
        ...terms,
        [index]: value,
      })
    );

    const line =
      this.prescriptionLines()[index];

    if (line?.medicamentUuid) {
      this.updatePrescriptionLine(
        index,
        'medicamentUuid',
        ''
      );
    } else {
      this.marquerPrescriptionModifiee();
    }
  }

  getMedicamentSuggestions(
    index: number
  ): MedicamentResponse[] {
    const search =
      this.getMedicamentSearch(index)
        .trim()
        .toLowerCase();

    if (!search) {
      return [];
    }

    return this.medicaments()
      .filter(medicament => {
        const nom =
          medicament.nom.toLowerCase();

        const forme =
          medicament.formeGalenique
            .toLowerCase();

        return (
          nom.includes(search) ||
          forme.includes(search)
        );
      })
      .slice(0, 8);
  }

  selectionnerMedicament(
    index: number,
    medicament: MedicamentResponse
  ): void {
    this.medicamentSearchTerms.update(
      terms => ({
        ...terms,
        [index]:
          `${medicament.nom} — ${medicament.formeGalenique}`,
      })
    );

    this.updatePrescriptionLine(
      index,
      'medicamentUuid',
      medicament.uuid
    );
  }

  getMedicamentLabel(
    medicamentUuid: string
  ): string {
    const medicament =
      this.medicaments().find(
        item =>
          item.uuid === medicamentUuid
      );

    if (!medicament) {
      return 'Médicament non renseigné';
    }

    return `${medicament.nom} — ${medicament.formeGalenique}`;
  }

  getMedicamentForme(
    medicamentUuid: string
  ): string {
    return (
      this.medicaments().find(
        item =>
          item.uuid === medicamentUuid
      )?.formeGalenique ?? ''
    );
  }

  // ---------------------------------------------------------------------------
  // PRESCRIPTION
  // ---------------------------------------------------------------------------

  ouvrirPrescription(): void {
    const consultationUuid =
      this.consultationUuid();

    if (!consultationUuid) {
      this.showSuccessMessage(
        'Enregistrez d’abord la consultation avant de créer une prescription.'
      );

      this.activeTab.set('consultation');
      return;
    }

    this.selectedAction.set(null);
    this.activeTab.set('prescription');

    this.chargerPrescriptionExistante();
  }

  private chargerPrescriptionExistante(): void {
    const patientUuid =
      this.patientUuid();

    const consultationUuid =
      this.consultationUuid();

    if (
      !patientUuid ||
      !consultationUuid
    ) {
      return;
    }

    this.prescriptionService
      .rechercherParPatient(
        patientUuid,
        0,
        100,
        'datePrescription,desc'
      )
      .subscribe({
        next: response => {
          const existante =
            response.content.find(
              item =>
                item.consultationUuid ===
                consultationUuid
            );

          if (!existante) {
            this.prescription.set(null);
            this.prescriptionDirty.set(false);

            if (
              this.prescriptionLines()
                .length === 0
            ) {
              this.ajouterLignePrescription(false);
            }

            return;
          }

          this.prescription.set(
            existante
          );

          const lignes =
            existante.lignes.map(
              ligne => this.creerFormLineDepuisResponse(ligne)
            );

          this.prescriptionLines.set(
            lignes
          );

          this.initialiserRechercheMedicaments(
            lignes
          );

          this.prescriptionDirty.set(false);
        },

        error: error => {
          console.error(
            'Erreur lors du chargement de la prescription',
            error
          );
        },
      });
  }

  private creerFormLineDepuisResponse(
    ligne: PrescriptionResponse['lignes'][number]
  ): PrescriptionLineForm {
    return {
      medicamentUuid:
        ligne.medicamentUuid,

      posologie:
        ligne.posologie,

      voieAdministration:
        ligne.voieAdministration ??
        '',

      frequence:
        ligne.frequence ??
        '',

      duree:
        ligne.duree ??
        '',

      quantite:
        ligne.quantite ??
        this.calculerQuantite(
          ligne.posologie,
          ligne.frequence ?? '',
          ligne.duree ?? ''
        ),

      instructions:
        ligne.instructions ??
        '',
    };
  }

  private initialiserRechercheMedicaments(
    lignes: PrescriptionLineForm[]
  ): void {
    const searchTerms: Record<
      number,
      string
    > = {};

    lignes.forEach(
      (ligne, index) => {
        if (!ligne.medicamentUuid) {
          return;
        }

        const medicament =
          this.medicaments().find(
            item =>
              item.uuid ===
              ligne.medicamentUuid
          );

        if (medicament) {
          searchTerms[index] =
            `${medicament.nom} — ${medicament.formeGalenique}`;
        }
      }
    );

    this.medicamentSearchTerms.set(
      searchTerms
    );
  }

  ajouterLignePrescription(
    marquerModifiee = true
  ): void {
    const index =
      this.prescriptionLines().length;

    this.prescriptionLines.update(
      lines => [
        ...lines,
        this.creerLigneVide(),
      ]
    );

    this.medicamentSearchTerms.update(
      terms => ({
        ...terms,
        [index]: '',
      })
    );

    if (marquerModifiee) {
      this.marquerPrescriptionModifiee();
    }
  }

  supprimerLignePrescription(
    index: number
  ): void {
    if (
      this.prescriptionLines().length <= 1
    ) {
      return;
    }

    this.prescriptionLines.update(
      lines =>
        lines.filter(
          (_, currentIndex) =>
            currentIndex !== index
        )
    );

    this.medicamentSearchTerms.update(
      terms => {
        const newTerms: Record<
          number,
          string
        > = {};

        Object.entries(terms).forEach(
          ([key, value]) => {
            const currentIndex =
              Number(key);

            if (
              currentIndex < index
            ) {
              newTerms[currentIndex] =
                value;
            }

            if (
              currentIndex > index
            ) {
              newTerms[
                currentIndex - 1
              ] = value;
            }
          }
        );

        return newTerms;
      }
    );

    this.marquerPrescriptionModifiee();
  }

  updatePrescriptionLine(
    index: number,
    field: keyof PrescriptionLineForm,
    value: string
  ): void {
    this.prescriptionLines.update(
      lines =>
        lines.map(
          (
            line,
            currentIndex
          ) => {
            if (
              currentIndex !== index
            ) {
              return line;
            }

            const updatedLine: PrescriptionLineForm = {
              ...line,
              [field]: value,
            };

            if (
              field === 'posologie' ||
              field === 'frequence' ||
              field === 'duree'
            ) {
              updatedLine.quantite =
                this.calculerQuantite(
                  updatedLine.posologie,
                  updatedLine.frequence,
                  updatedLine.duree
                );
            }

            return updatedLine;
          }
        )
    );

    this.marquerPrescriptionModifiee();
  }

  private creerLigneVide(): PrescriptionLineForm {
    return {
      medicamentUuid: '',
      posologie: '',
      voieAdministration: '',
      frequence: '',
      duree: '',
      quantite: '',
      instructions: '',
    };
  }

  private marquerPrescriptionModifiee(): void {
    this.prescriptionDirty.set(true);
  }

  canSavePrescription(): boolean {
    if (this.isSavingPrescription()) {
      return false;
    }

    if (!this.prescriptionValide()) {
      return false;
    }

    if (this.prescription()) {
      return this.prescriptionDirty();
    }

    return true;
  }

  private prescriptionValide(): boolean {
    if (
      this.prescriptionLines()
        .length === 0
    ) {
      return false;
    }

    return this.prescriptionLines()
      .every(line =>
        Boolean(
          line.medicamentUuid &&
          line.posologie.trim()
        )
      );
  }

  enregistrerPrescription(): void {
    if (!this.canSavePrescription()) {
      return;
    }

    const consultationUuid =
      this.consultationUuid();

    const patientUuid =
      this.patientUuid();

    if (
      !consultationUuid ||
      !patientUuid
    ) {
      this.showSuccessMessage(
        'Enregistrez d’abord la consultation.'
      );
      return;
    }

    const lignes =
      this.prescriptionLines();

    if (!this.prescription()) {
      const request:
        CreerPrescriptionRequest = {
        patientUuid,
        consultationUuid,

        datePrescription:
          this.consultationForm
            .controls
            .dateConsultation
            .value ??
          this.getCurrentDateTime(),

        lignes:
          lignes.map(
            line => ({
              medicamentUuid:
                line.medicamentUuid,

              posologie:
                line.posologie.trim(),

              voieAdministration:
                line.voieAdministration.trim() ||
                undefined,

              frequence:
                line.frequence.trim() ||
                undefined,

              duree:
                line.duree.trim() ||
                undefined,

              quantite:
                line.quantite.trim() ||
                undefined,

              instructions:
                line.instructions.trim() ||
                undefined,
            })
          ),
      };

      this.isSavingPrescription.set(true);

      this.prescriptionService
        .creer(request)
        .pipe(
          finalize(() =>
            this.isSavingPrescription.set(false)
          )
        )
        .subscribe({
          next: prescription => {
            this.finaliserSauvegardePrescription(
              prescription,
              'Prescription enregistrée avec succès.',
              'Prescription créée'
            );
          },

          error: error => {
            console.error(
              'Erreur lors de la création de la prescription',
              error
            );
          },
        });

      return;
    }

    const prescriptionExistante =
      this.prescription();

    if (!prescriptionExistante) {
      return;
    }

    const request:
      ModifierPrescriptionRequest = {
      datePrescription:
        prescriptionExistante.datePrescription,

      lignes:
        lignes.map(
          line => ({
            medicamentUuid:
              line.medicamentUuid,

            posologie:
              line.posologie.trim(),

            voieAdministration:
              line.voieAdministration.trim() ||
              undefined,

            frequence:
              line.frequence.trim() ||
              undefined,

            duree:
              line.duree.trim() ||
              undefined,

            quantite:
              line.quantite.trim() ||
              undefined,

            instructions:
              line.instructions.trim() ||
              undefined,
          })
        ),
    };

    this.isSavingPrescription.set(true);

    this.prescriptionService
      .modifier(
        prescriptionExistante.uuid,
        request
      )
      .pipe(
        finalize(() =>
          this.isSavingPrescription.set(false)
        )
      )
      .subscribe({
        next: prescription => {
          this.finaliserSauvegardePrescription(
            prescription,
            'Ordonnance mise à jour avec succès.',
            'Prescription mise à jour'
          );
        },

        error: error => {
          console.error(
            'Erreur lors de la mise à jour de la prescription',
            error
          );
        },
      });
  }

  private finaliserSauvegardePrescription(
    prescription: PrescriptionResponse,
    message: string,
    historiqueTitle: string
  ): void {
    this.prescription.set(
      prescription
    );

    const lignes =
      prescription.lignes.map(
        ligne =>
          this.creerFormLineDepuisResponse(
            ligne
          )
      );

    this.prescriptionLines.set(
      lignes
    );

    this.initialiserRechercheMedicaments(
      lignes
    );

    this.prescriptionDirty.set(
      false
    );

    this.ajouterActionPrescription(
      prescription
    );

    this.history.update(
      items => [
        ...items,
        {
          time:
            this.getCurrentTime(),

          title:
            historiqueTitle,

          description:
            `${prescription.lignes.length} médicament${prescription.lignes.length > 1 ? 's' : ''} dans l’ordonnance.`,
        },
      ]
    );

    this.showSuccessMessage(
      message
    );

    this.activeTab.set(
      'prescription'
    );
  }

  // ---------------------------------------------------------------------------
  // CALCUL QUANTITE
  // ---------------------------------------------------------------------------

  private calculerQuantite(
    posologie: string,
    frequence: string,
    duree: string
  ): string {
    const dose =
      this.extraireNombre(
        posologie
      );

    const prisesParJour =
      this.extrairePrisesParJour(
        frequence
      );

    const nombreJours =
      this.extraireNombreJours(
        duree
      );

    if (
      dose === null ||
      prisesParJour === null ||
      nombreJours === null
    ) {
      return '';
    }

    const quantite =
      dose *
      prisesParJour *
      nombreJours;

    if (
      !Number.isFinite(quantite) ||
      quantite <= 0
    ) {
      return '';
    }

    const unite =
      this.extraireUnitePosologie(
        posologie
      );

    const valeur =
      Number.isInteger(quantite)
        ? String(quantite)
        : String(
          Number(
            quantite.toFixed(2)
          )
        ).replace('.', ',');

    return unite
      ? `${valeur} ${this.formaterUnite(unite, quantite)}`
      : valeur;
  }

  private extraireNombre(
    value: string
  ): number | null {
    const texte =
      value
        .trim()
        .replace(',', '.');

    const fraction =
      texte.match(
        /(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/
      );

    if (fraction) {
      const numerateur =
        Number(fraction[1]);

      const denominateur =
        Number(fraction[2]);

      if (
        denominateur !== 0
      ) {
        return (
          numerateur /
          denominateur
        );
      }
    }

    const match =
      texte.match(
        /\d+(?:\.\d+)?/
      );

    if (!match) {
      return null;
    }

    const nombre =
      Number(match[0]);

    return Number.isFinite(nombre)
      ? nombre
      : null;
  }

  private extrairePrisesParJour(
    value: string
  ): number | null {
    const texte =
      value
        .trim()
        .toLowerCase()
        .replace(',', '.');

    if (!texte) {
      return null;
    }

    const match =
      texte.match(
        /(\d+(?:\.\d+)?)\s*(?:fois|prise|prises)\s*(?:\/|\s+par\s+)\s*jour/
      );

    if (match) {
      const nombre =
        Number(match[1]);

      return Number.isFinite(nombre)
        ? nombre
        : null;
    }

    const foisParJour =
      texte.match(
        /(\d+(?:\.\d+)?)\s*\/\s*j(?:our)?/
      );

    if (foisParJour) {
      const nombre =
        Number(foisParJour[1]);

      return Number.isFinite(nombre)
        ? nombre
        : null;
    }

    if (
      /\bune fois par jour\b/.test(
        texte
      )
    ) {
      return 1;
    }

    if (
      /\bdeux fois par jour\b/.test(
        texte
      )
    ) {
      return 2;
    }

    if (
      /\btrois fois par jour\b/.test(
        texte
      )
    ) {
      return 3;
    }

    if (
      /\bquatre fois par jour\b/.test(
        texte
      )
    ) {
      return 4;
    }

    return null;
  }

  private extraireNombreJours(
    value: string
  ): number | null {
    const texte =
      value
        .trim()
        .toLowerCase()
        .replace(',', '.');

    if (!texte) {
      return null;
    }

    const jours =
      texte.match(
        /(\d+(?:\.\d+)?)\s*(?:jour|jours|j)\b/
      );

    if (jours) {
      const nombre =
        Number(jours[1]);

      return Number.isFinite(nombre)
        ? nombre
        : null;
    }

    const semaines =
      texte.match(
        /(\d+(?:\.\d+)?)\s*(?:semaine|semaines)\b/
      );

    if (semaines) {
      const nombre =
        Number(semaines[1]) * 7;

      return Number.isFinite(nombre)
        ? nombre
        : null;
    }

    return null;
  }

  private extraireUnitePosologie(
    value: string
  ): string {
    const texte =
      value
        .trim()
        .toLowerCase();

    const unites = [
      'comprimés',
      'comprimé',
      'gélules',
      'gélule',
      'capsules',
      'capsule',
      'sachets',
      'sachet',
      'ampoules',
      'ampoule',
      'suppositoires',
      'suppositoire',
      'cuillères',
      'cuillère',
      'ml',
      'g',
      'mg',
      'gouttes',
      'goutte',
    ];

    const unite =
      unites.find(
        item =>
          new RegExp(
            `\\b${item}\\b`,
            'i'
          ).test(texte)
      );

    return unite ?? '';
  }

  private formaterUnite(
    unite: string,
    quantite: number
  ): string {
    if (
      quantite <= 1 ||
      unite.endsWith('s') ||
      ['ml', 'g', 'mg'].includes(unite)
    ) {
      return unite;
    }

    const pluriels: Record<string, string> = {
      comprimé: 'comprimés',
      gélule: 'gélules',
      capsule: 'capsules',
      sachet: 'sachets',
      ampoule: 'ampoules',
      suppositoire: 'suppositoires',
      cuillère: 'cuillères',
      goutte: 'gouttes',
    };

    return pluriels[unite] ?? `${unite}s`;
  }

  private ajouterActionPrescription(
    prescription: PrescriptionResponse
  ): void {
    this.actions.update(
      items => {
        const existing =
          items.find(
            item =>
              item.type ===
              'prescription'
          );

        if (existing) {
          return items;
        }

        return [
          ...items,
          {
            id: Date.now(),
            type: 'prescription',
            title: 'Prescription',
            description:
              `${prescription.lignes.length} médicament${prescription.lignes.length > 1 ? 's' : ''} prescrit${prescription.lignes.length > 1 ? 's' : ''}.`,
            status: 'Créée',
            date: this.getCurrentDate(),
          },
        ];
      }
    );
  }

  // ---------------------------------------------------------------------------
  // IMPRESSION ORDONNANCE
  // ---------------------------------------------------------------------------

  ouvrirOrdonnance(): void {
    const prescription =
      this.prescription();

    if (!prescription) {
      return;
    }

    this.ouvrirFenetreOrdonnance(
      prescription
    );
  }

  imprimerOrdonnance(): void {
    const prescription =
      this.prescription();

    if (!prescription) {
      return;
    }

    this.ouvrirFenetreOrdonnance(
      prescription,
      true
    );
  }

  private ouvrirFenetreOrdonnance(
    prescription: PrescriptionResponse,
    impression = false
  ): void {
    const patient =
      this.patient();

    const nomPatient =
      patient
        ? `${patient.prenom} ${patient.nom}`
        : 'Patient';

    const dateNaissance =
      patient?.dateNaissance
        ? this.formaterDate(
          patient.dateNaissance
        )
        : '';

    const datePrescription =
      this.formaterDateHeure(
        prescription.datePrescription
      );

    const lignesHtml =
      prescription.lignes
        .map(
          (ligne, index) => {
            const medicament =
              this.medicaments()
                .find(
                  item =>
                    item.uuid ===
                    ligne.medicamentUuid
                );

            const nomMedicament =
              medicament?.nom ??
              'Médicament';

            const forme =
              medicament?.formeGalenique
                ? ` — ${medicament.formeGalenique}`
                : '';

            const quantite =
              ligne.quantite ??
              this.calculerQuantite(
                ligne.posologie,
                ligne.frequence ?? '',
                ligne.duree ?? ''
              );

            return `
              <div class="prescription-line">

                <div class="prescription-line__title">
                  ${index + 1}.
                  ${this.escapeHtml(
              nomMedicament
            )}
                  ${this.escapeHtml(
              forme
            )}
                </div>

                <div class="prescription-line__details">
                  <strong>Posologie :</strong>
                  ${this.escapeHtml(
              ligne.posologie
            )}
                </div>

                ${ligne.voieAdministration
                ? `
                      <div class="prescription-line__details">
                        <strong>Voie :</strong>
                        ${this.escapeHtml(
                  ligne.voieAdministration
                )}
                      </div>
                    `
                : ''
              }

                ${ligne.frequence
                ? `
                      <div class="prescription-line__details">
                        <strong>Fréquence :</strong>
                        ${this.escapeHtml(
                  ligne.frequence
                )}
                      </div>
                    `
                : ''
              }

                ${ligne.duree
                ? `
                      <div class="prescription-line__details">
                        <strong>Durée :</strong>
                        ${this.escapeHtml(
                  ligne.duree
                )}
                      </div>
                    `
                : ''
              }

                ${quantite
                ? `
                      <div class="prescription-line__details">
                        <strong>Quantité :</strong>
                        ${this.escapeHtml(
                  quantite
                )}
                      </div>
                    `
                : ''
              }

                ${ligne.instructions
                ? `
                      <div class="prescription-line__instructions">
                        ${this.escapeHtml(
                  ligne.instructions
                )}
                      </div>
                    `
                : ''
              }

              </div>
            `;
          }
        )
        .join('');

    const fenetre =
      window.open(
        '',
        '_blank',
        'width=900,height=1000'
      );

    if (!fenetre) {
      this.showSuccessMessage(
        'Impossible d’ouvrir la fenêtre d’ordonnance. Vérifiez le blocage des fenêtres pop-up.'
      );

      return;
    }

    fenetre.document.write(`
      <!DOCTYPE html>

      <html lang="fr">

        <head>

          <meta charset="UTF-8">

          <title>
            Ordonnance -
            ${this.escapeHtml(
      nomPatient
    )}
          </title>

          <style>

            * {
              box-sizing: border-box;
            }

            body {
              margin: 0;
              padding: 40px;

              font-family:
                Arial,
                Helvetica,
                sans-serif;

              color: #172033;
              background: #ffffff;
            }

            .ordonnance {
              max-width: 800px;
              margin: 0 auto;
            }

            .header {
              display: flex;
              justify-content: space-between;
              gap: 30px;

              padding-bottom: 25px;

              border-bottom:
                2px solid #0f2557;
            }

            .cabinet {
              font-size: 14px;
              line-height: 1.6;
            }

            .cabinet strong {
              display: block;

              font-size: 18px;

              color: #0f2557;
            }

            .document-title {
              text-align: right;
            }

            .document-title h1 {
              margin: 0;

              font-size: 30px;

              color: #0f2557;

              letter-spacing: 1px;
            }

            .document-title span {
              display: block;

              margin-top: 8px;

              color: #667085;

              font-size: 13px;
            }

            .patient {
              margin-top: 30px;

              padding: 18px 20px;

              border:
                1px solid #dfe4ec;

              border-radius: 8px;

              background: #f8fafc;
            }

            .patient strong {
              display: block;

              font-size: 17px;

              margin-bottom: 5px;
            }

            .patient span {
              color: #667085;

              font-size: 13px;
            }

            .prescriptions {
              margin-top: 35px;
            }

            .prescriptions h2 {
              margin:
                0 0 20px;

              font-size: 17px;

              color: #0f2557;
            }

            .prescription-line {
              padding: 18px 0;

              border-bottom:
                1px solid #e5e7eb;
            }

            .prescription-line__title {
              margin-bottom: 10px;

              font-size: 16px;

              font-weight: 700;
            }

            .prescription-line__details {
              margin-top: 5px;

              font-size: 14px;

              line-height: 1.5;
            }

            .prescription-line__instructions {
              margin-top: 10px;

              padding: 10px;

              border-left:
                3px solid #00b4b6;

              background: #f4fbfb;

              font-size: 13px;

              line-height: 1.5;
            }

            .footer {
              display: flex;

              justify-content:
                space-between;

              gap: 40px;

              margin-top: 80px;

              padding-top: 20px;
            }

            .footer-date {
              font-size: 13px;
            }

            .signature {
              min-width: 220px;

              text-align: center;
            }

            .signature-line {
              margin-top: 60px;

              border-top:
                1px solid #333;

              padding-top: 8px;

              font-size: 13px;
            }

            @media print {

              body {
                padding: 0;
              }

              .ordonnance {
                max-width: none;
              }

            }

          </style>

        </head>

        <body>

          <main class="ordonnance">

            <header class="header">

              <div class="cabinet">

                <strong>
                  PediaSaaS
                </strong>

                Cabinet médical

              </div>

              <div class="document-title">

                <h1>
                  ORDONNANCE
                </h1>

                <span>
                  ${this.escapeHtml(
      datePrescription
    )}
                </span>

              </div>

            </header>

            <section class="patient">

              <strong>
                Patient :
                ${this.escapeHtml(
      nomPatient
    )}
              </strong>

              ${dateNaissance
        ? `
                    <span>
                      Né(e) le
                      ${this.escapeHtml(
          dateNaissance
        )}
                    </span>
                  `
        : ''
      }

            </section>

            <section class="prescriptions">

              <h2>
                Prescription médicale
              </h2>

              ${lignesHtml}

            </section>

            <footer class="footer">

              <div class="footer-date">

                Date :
                ${this.escapeHtml(
        datePrescription
      )}

              </div>

              <div class="signature">

                <div class="signature-line">
                  Signature et cachet du médecin
                </div>

              </div>

            </footer>

          </main>

        </body>

      </html>
    `);

    fenetre.document.close();

    fenetre.focus();

    if (impression) {
      setTimeout(() => {
        fenetre.print();
      }, 300);
    }
  }

  private escapeHtml(
    value: string
  ): string {
    return value
      .replaceAll(
        '&',
        '&amp;'
      )
      .replaceAll(
        '<',
        '&lt;'
      )
      .replaceAll(
        '>',
        '&gt;'
      )
      .replaceAll(
        '"',
        '&quot;'
      )
      .replaceAll(
        "'",
        '&#039;'
      );
  }

  private formaterDate(
    value: string
  ): string {
    const date =
      new Date(value);

    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      return value;
    }

    return new Intl.DateTimeFormat(
      'fr-FR'
    ).format(date);
  }

  private formaterDateHeure(
    value: string
  ): string {
    const date =
      new Date(value);

    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      return value;
    }

    return new Intl.DateTimeFormat(
      'fr-FR',
      {
        dateStyle: 'long',
        timeStyle: 'short',
      }
    ).format(date);
  }

  // ---------------------------------------------------------------------------
  // NOTES
  // ---------------------------------------------------------------------------

  addNote(): void {
    const content =
      this.noteForm.controls
        .content.value?.trim();

    if (!content) {
      return;
    }

    this.notes.update(
      items => [
        ...items,
        {
          id: Date.now(),
          content,
          date:
            `${this.getCurrentDate()} à ${this.getCurrentTime()}`,
          author: 'Dr. Diallo',
        },
      ]
    );

    this.history.update(
      items => [
        ...items,
        {
          time:
            this.getCurrentTime(),
          title:
            'Note ajoutée',
          description:
            'Une note complémentaire a été ajoutée.',
        },
      ]
    );

    this.noteForm.reset();
  }

  removeNote(
    noteId: number
  ): void {
    this.notes.update(
      items =>
        items.filter(
          note =>
            note.id !== noteId
        )
    );
  }

  // ---------------------------------------------------------------------------
  // CONSULTATION
  // ---------------------------------------------------------------------------

  saveDraft(): void {
    if (this.isSaving()) {
      return;
    }

    if (
      this.consultationForm.invalid
    ) {
      this.consultationForm
        .markAllAsTouched();

      return;
    }

    const patientUuid =
      this.patientUuid();

    if (!patientUuid) {
      console.warn(
        'Impossible de sauvegarder : patientUuid absent.'
      );

      return;
    }

    this.isSaving.set(true);
    this.successMessage.set(null);

    const formValue =
      this.consultationForm
        .getRawValue();

    if (!this.consultationUuid()) {
      this.consultationService
        .demarrer({
          patientUuid,

          rendezVousUuid:
            null,

          dateConsultation:
            formValue.dateConsultation!,

          typeConsultation:
            formValue.typeConsultation as any,

          motif:
            formValue.motif!,

          anamnese:
            formValue.anamnese ||
            null,

          examenClinique:
            formValue.examenClinique ||
            null,

          diagnostic:
            formValue.diagnostic ||
            null,

          conduiteATenir:
            formValue.conduiteATenir ||
            null,

          poidsKg:
            formValue.poidsKg,

          tailleCm:
            formValue.tailleCm,

          perimetreCranienCm:
            formValue.perimetreCranienCm,

          temperatureCelsius:
            formValue.temperatureCelsius,
        })
        .pipe(
          finalize(() =>
            this.isSaving.set(false)
          )
        )
        .subscribe({
          next: consultation => {
            this.consultationUuid.set(
              consultation.uuid
            );

            this.consultationStatus.set(
              consultation.statut
            );

            this.showSuccessMessage(
              'La consultation a été enregistrée avec succès.'
            );

            this.history.update(
              history => [
                ...history,
                {
                  time:
                    this.getCurrentTime(),

                  title:
                    'Consultation enregistrée',

                  description:
                    'Le brouillon de la consultation a été enregistré.',
                },
              ]
            );
          },

          error: error => {
            console.error(
              'Erreur lors de l’enregistrement de la consultation',
              error
            );
          },
        });

      return;
    }

    this.consultationService
      .modifier(
        this.consultationUuid()!,
        {
          dateConsultation:
            formValue.dateConsultation!,

          typeConsultation:
            formValue.typeConsultation as any,

          motif:
            formValue.motif!,

          anamnese:
            formValue.anamnese ||
            null,

          examenClinique:
            formValue.examenClinique ||
            null,

          diagnostic:
            formValue.diagnostic ||
            null,

          conduiteATenir:
            formValue.conduiteATenir ||
            null,

          poidsKg:
            formValue.poidsKg,

          tailleCm:
            formValue.tailleCm,

          perimetreCranienCm:
            formValue.perimetreCranienCm,

          temperatureCelsius:
            formValue.temperatureCelsius,
        }
      )
      .pipe(
        finalize(() =>
          this.isSaving.set(false)
        )
      )
      .subscribe({
        next: () => {
          this.showSuccessMessage(
            'La consultation a été mise à jour avec succès.'
          );

          this.history.update(
            history => [
              ...history,
              {
                time:
                  this.getCurrentTime(),

                title:
                  'Consultation mise à jour',

                description:
                  'Les modifications ont été enregistrées.',
              },
            ]
          );
        },

        error: error => {
          console.error(
            'Erreur lors de la mise à jour de la consultation',
            error
          );
        },
      });
  }

  terminateConsultation(): void {
    if (
      this.consultationForm.invalid
    ) {
      this.consultationForm
        .markAllAsTouched();

      this.activeTab.set(
        'consultation'
      );

      return;
    }

    const consultationUuid =
      this.consultationUuid();

    if (!consultationUuid) {
      this.saveDraftAndTerminate();
      return;
    }

    this.isSaving.set(true);

    this.consultationService
      .terminer(
        consultationUuid
      )
      .subscribe({
        next: () => {
          this.isSaving.set(false);

          this.consultationStatus.set(
            StatutConsultation.TERMINEE
          );

          this.history.update(
            items => [
              ...items,
              {
                time:
                  this.getCurrentTime(),

                title:
                  'Consultation terminée',

                description:
                  'La consultation a été finalisée.',
              },
            ]
          );

          this.showSuccessMessage(
            'Consultation terminée avec succès.'
          );
        },

        error: () => {
          this.isSaving.set(false);
        },
      });
  }

  private saveDraftAndTerminate(): void {
    const patientUuid =
      this.patientUuid();

    if (!patientUuid) {
      return;
    }

    const formValue =
      this.consultationForm
        .getRawValue();

    this.isSaving.set(true);

    this.consultationService
      .demarrer({
        patientUuid,

        rendezVousUuid:
          null,

        dateConsultation:
          formValue.dateConsultation!,

        typeConsultation:
          formValue.typeConsultation as any,

        motif:
          formValue.motif!,

        anamnese:
          formValue.anamnese ||
          null,

        examenClinique:
          formValue.examenClinique ||
          null,

        diagnostic:
          formValue.diagnostic ||
          null,

        conduiteATenir:
          formValue.conduiteATenir ||
          null,

        poidsKg:
          formValue.poidsKg,

        tailleCm:
          formValue.tailleCm,

        perimetreCranienCm:
          formValue.perimetreCranienCm,

        temperatureCelsius:
          formValue.temperatureCelsius,
      })
      .subscribe({
        next: consultation => {
          this.consultationUuid.set(
            consultation.uuid
          );

          this.consultationService
            .terminer(
              consultation.uuid
            )
            .subscribe({
              next: () => {
                this.isSaving.set(
                  false
                );

                this.consultationStatus.set(
                  StatutConsultation.TERMINEE
                );

                this.history.update(
                  items => [
                    ...items,
                    {
                      time:
                        this.getCurrentTime(),

                      title:
                        'Consultation terminée',

                      description:
                        'La consultation a été finalisée.',
                    },
                  ]
                );

                this.showSuccessMessage(
                  'Consultation terminée avec succès.'
                );
              },

              error: () => {
                this.isSaving.set(
                  false
                );
              },
            });
        },

        error: () => {
          this.isSaving.set(false);
        },
      });
  }

  cancelConsultation(): void {
    const consultationUuid =
      this.consultationUuid();

    if (!consultationUuid) {
      window.history.back();
      return;
    }

    this.consultationService
      .annuler(
        consultationUuid
      )
      .subscribe({
        next: () => {
          void this.router.navigate([
            '/patient',
          ]);
        },
      });
  }

  isFieldInvalid(
    fieldName:
      keyof typeof this.consultationForm.controls
  ): boolean {
    const control =
      this.consultationForm.controls[
      fieldName
      ];

    return (
      control.invalid &&
      control.touched
    );
  }

  // ---------------------------------------------------------------------------
  // DATES / MESSAGES
  // ---------------------------------------------------------------------------

  getCurrentTime(): string {
    return new Intl.DateTimeFormat(
      'fr-FR',
      {
        hour: '2-digit',
        minute: '2-digit',
      }
    ).format(new Date());
  }

  private getCurrentDate(): string {
    return new Intl.DateTimeFormat(
      'fr-FR'
    ).format(new Date());
  }

  private getCurrentDateTime(): string {
    const now =
      new Date();

    const year =
      now.getFullYear();

    const month =
      String(
        now.getMonth() + 1
      ).padStart(2, '0');

    const day =
      String(
        now.getDate()
      ).padStart(2, '0');

    const hours =
      String(
        now.getHours()
      ).padStart(2, '0');

    const minutes =
      String(
        now.getMinutes()
      ).padStart(2, '0');

    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  private showSuccessMessage(
    message: string
  ): void {
    this.successMessage.set(
      message
    );

    setTimeout(() => {
      this.successMessage.set(
        null
      );
    }, 3000);
  }
}