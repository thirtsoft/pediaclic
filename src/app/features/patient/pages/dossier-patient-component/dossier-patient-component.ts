import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { ConsultationListeResponse } from '@core/models/consultation/consultation-list-response.model';
import { ConsultationPatientRechercheRequest } from '@core/models/consultation/consultation-patient-recherche-request.model';
import { ConsultationResponse } from '@core/models/consultation/consultation-response.model';
import { StatutConsultation } from '@core/models/consultation/statut-consultation.model';
import { TypeConsultation } from '@core/models/consultation/type-consultation.model';

import { CreerMesureCroissanceRequest } from '@core/models/mesurecroissance/create-mesure-croissance-request';
import { MesureCroissanceResponse } from '@core/models/mesurecroissance/mesure-croissance-response';

import { PatientResponse } from '@core/models/patient/patient-response';
import { RelationParentPatientResponse } from '@core/models/patient/relation-parent-patient-response';
import { RendezVousCreateRequest } from '@core/models/rendezvous/rendezvous-create-request';
import { RendezVousPatientRechercheRequest } from '@core/models/rendezvous/rendezvous-patient-recherche-request';
import { RendezVousResponse } from '@core/models/rendezvous/rendezvous-response';
import { TypeRendezVous } from '@core/models/rendezvous/type-rendez-vous.model';
import { MedecinResponse } from '@core/models/user-manegment/medecin-response';
import { EtatVaccination, VaccinationPatientResponse } from '@core/models/vaccination/vaccination.model';

import { EtatResponse } from '@core/models/referentiel/etat-response.model';
import { AuthService } from '@features/auth/services/auth.service';
import { ConsultationService } from '@features/consultation/service/consultation.service';
import { MesureCroissanceService } from '@features/mesurcecroissance/service/mesurecroissance.service';
import { PatientService } from '@features/patient/services/patient.service';
import { ReferentielService } from '@features/referentiel/services/referentiel.service';
import { RendezVousService } from '@features/rendezvous/services/rendezvous.service';
import { UtilisateurService } from '@features/user-management/services/utilisateur.service';
import { VaccinationHistoriqueModalComponent } from '@features/vaccination/components/vaccination-historique-modal-component/vaccination-historique-modal-component';
import { VaccinationService } from '@features/vaccination/services/vaccination.service';
import { forkJoin } from 'rxjs';
import { PrescriptionService } from '@features/prescription/services/prescription.service';
import { PrescriptionResponse } from '@core/models/prescription/prescription-response.model';

interface Vaccin {
  id: string;
  nom: string;
  dose: number | null;
  datePrevue: string;

  etatUuid: string;
  etat: EtatVaccination;


  nouvelEtat: EtatVaccination | null;
  nouvelEtatUuid: string | null;

  dateAdministration: string | null;
  numeroLot: string | null;
  siteInjection: string | null;
  motif: string;

  horsCalendrier: boolean;
}

interface ActionSuivi {
  type: 'vaccination' | 'croissance';
  libelle: string;
  date: string;
}

interface Prescription {
  date: string;
  medicament: string;
  posologie: string;
  duree: string;
  statut: 'EN_COURS' | 'TERMINEE';
}

interface HistoriqueMedical {
  date: string;
  type: string;
  description: string;
}

type FiltreRendezVous = 'TOUS' | 'A_VENIR' | 'REALISES' | 'ANNULES';

@Component({
  selector: 'app-dossier-patient-component',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    VaccinationHistoriqueModalComponent,
  ],
  templateUrl: './dossier-patient-component.html',
  styleUrl: './dossier-patient-component.scss',
})
export class DossierPatientComponent implements OnInit {

  private readonly route = inject(ActivatedRoute);
  private readonly patientService = inject(PatientService);
  private readonly consultationService = inject(ConsultationService);
  private readonly rendezVousService = inject(RendezVousService);
  private readonly utilisateurService = inject(UtilisateurService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly mesureCroissanceService = inject(MesureCroissanceService);
  private readonly vaccinationService = inject(VaccinationService);
  private readonly referentielService = inject(ReferentielService);
  private readonly prescriptionService = inject(PrescriptionService);
  private readonly fb = inject(FormBuilder);

  readonly patient = signal<PatientResponse | null>(null);
  readonly parents = signal<RelationParentPatientResponse[]>([]);

  readonly chargement = signal(true);
  readonly erreur = signal<string | null>(null);

  readonly consultations = signal<ConsultationListeResponse[]>([]);
  readonly consultationsPage = signal<ConsultationListeResponse[]>([]);
  readonly chargementConsultations = signal(false);
  readonly erreurConsultations = signal<string | null>(null);

  readonly consultationPage = signal(0);
  readonly consultationSize = signal(10);
  readonly consultationTotalElements = signal(0);
  readonly consultationTotalPages = signal(0);

  readonly typeConsultation = signal<TypeConsultation | null>(null);
  readonly statutConsultation = signal<StatutConsultation | null>(null);
  readonly moisConsultation = signal<number | null>(null);
  readonly anneeConsultation = signal<number | null>(null);

  readonly typesConsultation = Object.values(TypeConsultation);
  readonly statutsConsultation = Object.values(StatutConsultation);

  readonly consultationSelectionnee = signal<ConsultationResponse | null>(null);
  readonly chargementConsultationDetail = signal(false);
  readonly erreurConsultationDetail = signal<string | null>(null);

  readonly moisConsultationOptions = [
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

  readonly anneesConsultation = Array.from(
    { length: 10 },
    (_, index) => new Date().getFullYear() - index
  );

  readonly vaccinationProgress = signal(85);

  readonly mesuresCroissance = signal<MesureCroissanceResponse[]>([]);
  readonly chargementCroissance = signal(false);
  readonly erreurCroissance = signal<string | null>(null);

  readonly afficherFormulaireCroissance = signal(false);
  readonly enregistrementCroissance = signal(false);
  readonly erreurAjoutCroissance = signal<string | null>(null);

  readonly formulaireCroissance = this.fb.group({
    dateMesure: ['', Validators.required],
    poidsKg: [null as number | null],
    tailleCm: [null as number | null],
    perimetreCranienCm: [null as number | null],
  });

  readonly rendezVous = signal<RendezVousResponse[]>([]);
  readonly rendezVousPage = signal<RendezVousResponse[]>([]);
  readonly chargementRendezVous = signal(false);
  readonly erreurRendezVous = signal<string | null>(null);

  readonly rendezVousPageNumber = signal(0);
  readonly rendezVousPageSize = signal(10);
  readonly rendezVousTotalElements = signal(0);
  readonly rendezVousTotalPages = signal(0);

  readonly typeRendezVous = signal<TypeRendezVous | null>(null);
  readonly moisRendezVous = signal<number | null>(null);
  readonly anneeRendezVous = signal<number | null>(null);
  readonly filtreRendezVous = signal<FiltreRendezVous>('TOUS');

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

  readonly medecins = signal<MedecinResponse[]>([]);
  readonly chargementMedecins = signal(false);
  readonly erreurMedecins = signal<string | null>(null);

  readonly roleUtilisateurConnecte = computed(
    () => this.authService.getUtilisateurConnecte()?.role ?? null
  );

  readonly estMedecinIndependant = computed(
    () => this.roleUtilisateurConnecte() === 'MEDECIN_INDEPENDANT'
  );

  patientUuid = '';

  readonly afficherFormulaireRendezVous = signal(false);
  readonly enregistrementRendezVous = signal(false);
  readonly erreurAjoutRendezVous = signal<string | null>(null);

  readonly rendezVousSelectionne = signal<RendezVousResponse | null>(null);

  readonly formulaireRendezVous = this.fb.group({
    dateHeureDebut: ['', Validators.required],
    dureeMinutes: [30, [Validators.required, Validators.min(1)]],
    typeRendezVous: [TypeRendezVous.CONSULTATION, Validators.required],
    medecinUuid: [''],
    motif: ['', [Validators.required, Validators.maxLength(500)]],
    note: ['', Validators.maxLength(1000)],
  });

  readonly prochainRendezVous = computed(() => {
    const maintenant = new Date().getTime();

    return [...this.rendezVous()]
      .filter((rendezVous) => {
        const date = new Date(rendezVous.dateHeureDebut).getTime();

        return (
          date >= maintenant &&
          !['ANNULE', 'REFUSE', 'NON_HONORE'].includes(rendezVous.etatCode)
        );
      })
      .sort(
        (a, b) =>
          new Date(a.dateHeureDebut).getTime() -
          new Date(b.dateHeureDebut).getTime()
      )[0] ?? null;
  });

  readonly rendezVousAffiches = computed(() => {
    const filtre = this.filtreRendezVous();
    const maintenant = new Date().getTime();

    return this.rendezVousPage().filter((rendezVous) => {
      const dateDebut = new Date(rendezVous.dateHeureDebut).getTime();

      switch (filtre) {
        case 'A_VENIR':
          return (
            dateDebut >= maintenant &&
            !['ANNULE', 'REFUSE', 'NON_HONORE'].includes(
              rendezVous.etatCode
            )
          );

        case 'REALISES':
          return ['TERMINE', 'ABSENT', 'NON_HONORE'].includes(
            rendezVous.etatCode
          );

        case 'ANNULES':
          return ['ANNULE', 'REFUSE'].includes(rendezVous.etatCode);

        default:
          return true;
      }
    });
  });

  readonly vaccins = signal<Vaccin[]>([]);
  readonly chargementVaccinations = signal(false);
  readonly erreurVaccinations = signal<string | null>(null);

  readonly afficherHistoriqueVaccination = signal(false);
  readonly vaccinationHistoriqueSelectionnee = signal<Vaccin | null>(null);

  readonly etatsVaccination = signal<EtatResponse[]>([]);

  readonly prescriptions = signal<PrescriptionResponse[]>([]);
  readonly prescriptionsChargement = signal(false);
  readonly prescriptionsErreur = signal(false);

  ngOnInit(): void {
    const patientUuid = this.route.snapshot.paramMap.get('uuid');

    if (!patientUuid) {
      this.erreur.set('Identifiant du patient introuvable.');
      this.chargement.set(false);
      return;
    }

    this.patientService.getByUuid(patientUuid).subscribe({
      next: (patient) => {
        this.patient.set(patient);
        this.parents.set(patient.parents ?? []);
        this.chargement.set(false);
        this.patientUuid = patientUuid;

        this.chargerDernieresConsultations();
        this.chargerMesuresCroissance();
        this.chargerRendezVous();
        this.chargerEtatsVaccination();

        if (!this.estMedecinIndependant()) {
          this.formulaireRendezVous.controls.medecinUuid.addValidators(
            Validators.required
          );
          this.formulaireRendezVous.controls.medecinUuid.updateValueAndValidity();

          this.chargerMedecins();
        }
      },
      error: () => {
        this.erreur.set('Impossible de charger les informations du patient.');
        this.chargement.set(false);
      },
    });
  }

  private chargerEtatsVaccination(): void {
    this.referentielService.rechercherEtatsVaccination().subscribe({
      next: (etats) => {
        this.etatsVaccination.set(etats);
      },
      error: (error) => {
        console.error(
          'Erreur lors du chargement des états de vaccination.',
          error
        );
      },
    });
  }

  get nomComplet(): string {
    const patient = this.patient();

    if (!patient) {
      return '';
    }

    return `${patient.prenom} ${patient.nom}`;
  }

  get age(): string {
    const patient = this.patient();

    if (!patient?.dateNaissance) {
      return '';
    }

    const naissance = new Date(patient.dateNaissance);
    const aujourdHui = new Date();

    let annees = aujourdHui.getFullYear() - naissance.getFullYear();
    let mois = aujourdHui.getMonth() - naissance.getMonth();

    if (mois < 0 || (mois === 0 && aujourdHui.getDate() < naissance.getDate())) {
      annees--;
      mois += 12;
    }

    if (annees > 0) {
      return `${annees} an${annees > 1 ? 's' : ''}`;
    }

    return `${Math.max(mois, 0)} mois`;
  }

  get sexeLabel(): string {
    const sexe = this.patient()?.sexe;

    if (!sexe) {
      return '—';
    }

    switch (sexe) {
      case 'MASCULIN':
        return 'Garçon';

      case 'FEMININ':
        return 'Fille';

      default:
        return String(sexe);
    }
  }

  get parentPrincipal(): RelationParentPatientResponse | null {
    return this.parents()[0] ?? null;
  }

  get telephoneParent(): string {
    return this.parentPrincipal?.parent.telephone ?? '—';
  }

  get emailParent(): string {
    return this.parentPrincipal?.parent.email ?? '—';
  }

  get parentNomComplet(): string {
    const parent = this.parentPrincipal?.parent;

    if (!parent) {
      return '—';
    }

    return `${parent.prenom} ${parent.nom}`;
  }

  get parentRelationLabel(): string {
    const relation = this.parentPrincipal?.typeRelation;

    switch (relation) {
      case 'PERE':
        return 'Père';

      case 'MERE':
        return 'Mère';

      case 'TUTEUR':
        return 'Tuteur';

      case 'TUTRICE':
        return 'Tutrice';

      case 'GRAND_PARENT':
        return 'Grand-parent';

      default:
        return 'Parent / Tuteur';
    }
  }

  get photoUrl(): string {
    return this.patient()?.sexe === 'FEMININ'
      ? 'assets/img/femme.png'
      : 'assets/img/homme.png';
  }

  chargerDernieresConsultations(): void {
    if (!this.patientUuid) {
      return;
    }

    this.consultationService
      .rechercherDernieresParPatient(this.patientUuid)
      .subscribe({
        next: (consultations) => {
          this.consultations.set(consultations);
        },
        error: () => {
          this.consultations.set([]);
        },
      });
  }

  chargerConsultations(page: number = this.consultationPage()): void {
    if (!this.patientUuid) {
      return;
    }

    this.chargementConsultations.set(true);
    this.erreurConsultations.set(null);

    const request: ConsultationPatientRechercheRequest = {
      patientUuid: this.patientUuid,
      typeConsultation: this.typeConsultation() ?? undefined,
      statutConsultation: this.statutConsultation() ?? undefined,
      mois: this.moisConsultation() ?? undefined,
      annee: this.anneeConsultation() ?? undefined,
    };

    this.consultationService
      .rechercherParPatientParPage(
        request,
        page,
        this.consultationSize()
      )
      .subscribe({
        next: (response) => {
          const data = response.data;

          this.consultationsPage.set(data.content);
          this.consultationPage.set(data.number);
          this.consultationTotalElements.set(data.totalElements);
          this.consultationTotalPages.set(data.totalPages);

          this.chargementConsultations.set(false);
        },
        error: () => {
          this.consultationsPage.set([]);
          this.consultationTotalElements.set(0);
          this.consultationTotalPages.set(0);

          this.erreurConsultations.set(
            'Impossible de charger les consultations du patient.'
          );

          this.chargementConsultations.set(false);
        },
      });
  }

  changerTypeConsultation(type: TypeConsultation | null): void {
    this.typeConsultation.set(type);
    this.chargerConsultations(0);
  }

  changerStatutConsultation(statut: StatutConsultation | null): void {
    this.statutConsultation.set(statut);
    this.chargerConsultations(0);
  }

  changerMoisConsultation(mois: number | null): void {
    this.moisConsultation.set(mois);
    this.chargerConsultations(0);
  }

  changerAnneeConsultation(annee: number | null): void {
    this.anneeConsultation.set(annee);
    this.chargerConsultations(0);
  }

  allerAuxConsultations(): void {
    this.selectTab('consultations');
    this.chargerConsultations(0);
  }

  consultationPagePrecedente(): void {
    const page = this.consultationPage();

    if (page > 0) {
      this.chargerConsultations(page - 1);
    }
  }

  reinitialiserFiltresConsultations(): void {
    this.typeConsultation.set(null);
    this.statutConsultation.set(null);
    this.moisConsultation.set(null);
    this.anneeConsultation.set(null);

    this.chargerConsultations(0);
  }

  consultationPageSuivante(): void {
    const page = this.consultationPage();
    const totalPages = this.consultationTotalPages();

    if (page < totalPages - 1) {
      this.chargerConsultations(page + 1);
    }
  }

  get consultationPremierePage(): number {
    return this.consultationPage() * this.consultationSize() + 1;
  }

  get consultationDernierePage(): number {
    return Math.min(
      (this.consultationPage() + 1) * this.consultationSize(),
      this.consultationTotalElements()
    );
  }

  formatDateConsultation(date: string): string {
    if (!date) {
      return '—';
    }

    const valeur = new Date(date);

    if (Number.isNaN(valeur.getTime())) {
      return date;
    }

    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(valeur);
  }

  getTypeConsultationLabel(
    type: ConsultationListeResponse['typeConsultation']
  ): string {
    switch (type) {
      case 'PREMIERE_CONSULTATION':
        return 'Première consultation';
      case 'SUIVI':
        return 'Suivi';
      case 'URGENCE':
        return 'Urgence';
      case 'PREVENTIVE':
        return 'Préventive';
      case 'TELECONSULTATION':
        return 'Téléconsultation';
      case 'AUTRE':
        return 'Autre';
      default:
        return String(type);
    }
  }

  getStatutConsultationLabel(
    statut: ConsultationListeResponse['statutConsultation']
  ): string {
    switch (statut) {
      case 'EN_COURS':
        return 'En cours';
      case 'TERMINEE':
        return 'Terminée';
      case 'ANNULEE':
        return 'Annulée';
      default:
        return String(statut);
    }
  }

  getStatutConsultationClass(
    statut: ConsultationListeResponse['statutConsultation']
  ): string {
    switch (statut) {
      case 'EN_COURS':
        return 'consultation-status consultation-status--progress';
      case 'TERMINEE':
        return 'consultation-status consultation-status--done';
      case 'ANNULEE':
        return 'consultation-status consultation-status--cancelled';
      default:
        return 'consultation-status';
    }
  }

  afficherConsultation(consultation: ConsultationListeResponse): void {
    this.consultationSelectionnee.set(null);
    this.erreurConsultationDetail.set(null);
    this.chargementConsultationDetail.set(true);

    this.consultationService.rechercherParUuid(consultation.uuid).subscribe({
      next: (detail) => {
        this.consultationSelectionnee.set(detail);
        this.chargementConsultationDetail.set(false);
      },
      error: () => {
        this.erreurConsultationDetail.set(
          'Impossible de charger le détail de la consultation.'
        );
        this.chargementConsultationDetail.set(false);
      },
    });
  }

  fermerConsultationDetail(): void {
    this.consultationSelectionnee.set(null);
    this.erreurConsultationDetail.set(null);
  }

  formatDateHeureConsultation(date: string): string {
    if (!date) {
      return '—';
    }

    const valeur = new Date(date);

    if (Number.isNaN(valeur.getTime())) {
      return date;
    }

    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(valeur);
  }

  chargerMedecins(): void {
    if (this.estMedecinIndependant()) {
      return;
    }

    this.chargementMedecins.set(true);
    this.erreurMedecins.set(null);

    this.utilisateurService.afficherLesMedecins().subscribe({
      next: (medecins) => {
        this.medecins.set(medecins);
        this.chargementMedecins.set(false);
      },
      error: () => {
        this.medecins.set([]);
        this.chargementMedecins.set(false);
        this.erreurMedecins.set(
          'Impossible de charger la liste des médecins.'
        );
      },
    });
  }

  getMedecinNom(medecin: MedecinResponse): string {
    return `${medecin.prenom} ${medecin.nom}`;
  }

  chargerRendezVous(page: number = this.rendezVousPageNumber()): void {
    if (!this.patientUuid) {
      return;
    }

    this.chargementRendezVous.set(true);
    this.erreurRendezVous.set(null);

    const request: RendezVousPatientRechercheRequest = {
      typeRendezVous: this.typeRendezVous() ?? undefined,
      mois: this.moisRendezVous() ?? undefined,
      annee: this.anneeRendezVous() ?? undefined,
    };

    this.rendezVousService
      .rechercherParPatient(this.patientUuid, request, page, this.rendezVousPageSize())
      .subscribe({
        next: (response) => {
          const data = response.data;

          this.rendezVous.set(data.content);
          this.rendezVousPage.set(data.content);
          this.rendezVousPageNumber.set(data.number);
          this.rendezVousTotalElements.set(data.totalElements);
          this.rendezVousTotalPages.set(data.totalPages);

          this.chargementRendezVous.set(false);
        },
        error: () => {
          this.rendezVous.set([]);
          this.rendezVousPage.set([]);
          this.rendezVousTotalElements.set(0);
          this.rendezVousTotalPages.set(0);

          this.erreurRendezVous.set('Impossible de charger les rendez-vous du patient.');

          this.chargementRendezVous.set(false);
        },
      });
  }

  changerTypeRendezVous(type: TypeRendezVous | null): void {
    this.typeRendezVous.set(type);
    this.chargerRendezVous(0);
  }

  changerMoisRendezVous(mois: number | null): void {
    this.moisRendezVous.set(mois);
    this.chargerRendezVous(0);
  }

  changerAnneeRendezVous(annee: number | null): void {
    this.anneeRendezVous.set(annee);
    this.chargerRendezVous(0);
  }

  changerFiltreRendezVous(filtre: FiltreRendezVous): void {
    this.filtreRendezVous.set(filtre);
  }

  reinitialiserFiltresRendezVous(): void {
    this.typeRendezVous.set(null);
    this.moisRendezVous.set(null);
    this.anneeRendezVous.set(null);
    this.filtreRendezVous.set('TOUS');

    this.chargerRendezVous(0);
  }

  rendezVousPagePrecedente(): void {
    const page = this.rendezVousPageNumber();

    if (page > 0) {
      this.chargerRendezVous(page - 1);
    }
  }

  rendezVousPageSuivante(): void {
    const page = this.rendezVousPageNumber();
    const totalPages = this.rendezVousTotalPages();

    if (page < totalPages - 1) {
      this.chargerRendezVous(page + 1);
    }
  }

  get rendezVousPremierePage(): number {
    if (this.rendezVousTotalElements() === 0) {
      return 0;
    }

    return (
      this.rendezVousPageNumber() *
      this.rendezVousPageSize() +
      1
    );
  }

  get rendezVousDernierePage(): number {
    return Math.min(
      (this.rendezVousPageNumber() + 1) *
      this.rendezVousPageSize(),
      this.rendezVousTotalElements()
    );
  }

  getTypeRendezVousLabel(type: TypeRendezVous): string {
    switch (type) {
      case TypeRendezVous.CONSULTATION:
        return 'Consultation';
      case TypeRendezVous.SUIVI:
        return 'Suivi';
      case TypeRendezVous.VACCINATION:
        return 'Vaccination';
      case TypeRendezVous.CONTROLE:
        return 'Contrôle';
      case TypeRendezVous.URGENCE:
        return 'Urgence';
      case TypeRendezVous.TELECONSULTATION:
        return 'Téléconsultation';
      case TypeRendezVous.AUTRE:
        return 'Autre';
      default:
        return type;
    }
  }

  getEtatRendezVousClass(code: string): string {
    switch (code) {
      case 'PROGRAMME':
      case 'CONFIRME':
        return 'appointment-list-status appointment-list-status--upcoming';

      case 'EN_ATTENTE':
        return 'appointment-list-status appointment-list-status--pending';

      case 'EN_COURS':
        return 'appointment-list-status appointment-list-status--progress';

      case 'TERMINE':
      case 'ABSENT':
      case 'NON_HONORE':
        return 'appointment-list-status appointment-list-status--completed';

      case 'ANNULE':
      case 'REFUSE':
        return 'appointment-list-status appointment-list-status--cancelled';

      case 'REPORTE':
        return 'appointment-list-status appointment-list-status--rescheduled';

      default:
        return 'appointment-list-status';
    }
  }

  getEtatRendezVousLabel(code: string, libelle: string): string {
    if (libelle) {
      return libelle;
    }

    switch (code) {
      case 'PROGRAMME':
        return 'Programmé';
      case 'CONFIRME':
        return 'Confirmé';
      case 'EN_ATTENTE':
        return 'En attente';
      case 'EN_COURS':
        return 'En cours';
      case 'TERMINE':
        return 'Terminé';
      case 'REPORTE':
        return 'Reporté';
      case 'ANNULE':
        return 'Annulé';
      case 'ABSENT':
        return 'Absent';
      case 'REFUSE':
        return 'Refusé';
      case 'NON_HONORE':
        return 'Non honoré';
      default:
        return code;
    }
  }

  formatDateRendezVous(date: string): string {
    if (!date) {
      return '—';
    }

    const valeur = new Date(date);

    if (Number.isNaN(valeur.getTime())) {
      return date;
    }

    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
      .format(valeur)
      .replace('.', '');
  }

  formatHeureRendezVous(date: string): string {
    if (!date) {
      return '—';
    }

    const valeur = new Date(date);

    if (Number.isNaN(valeur.getTime())) {
      return date;
    }

    return new Intl.DateTimeFormat('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(valeur);
  }

  ouvrirCreationRendezVous(): void {
    this.erreurAjoutRendezVous.set(null);
    this.erreurMedecins.set(null);

    this.formulaireRendezVous.reset({
      dateHeureDebut: this.formaterDatePourInput(
        new Date(Date.now() + 60 * 60 * 1000)
      ),
      dureeMinutes: 30,
      typeRendezVous: TypeRendezVous.CONSULTATION,
      medecinUuid: this.estMedecinIndependant()
        ? ''
        : this.medecins().length === 1
          ? this.medecins()[0].uuid
          : '',
      motif: '',
      note: '',
    });

    this.afficherFormulaireRendezVous.set(true);
  }

  fermerFormulaireRendezVous(): void {
    if (this.enregistrementRendezVous()) {
      return;
    }

    this.afficherFormulaireRendezVous.set(false);
    this.erreurAjoutRendezVous.set(null);
  }

  creerRendezVous(): void {
    if (!this.patientUuid) {
      return;
    }

    this.erreurAjoutRendezVous.set(null);

    if (this.formulaireRendezVous.invalid) {
      this.formulaireRendezVous.markAllAsTouched();
      return;
    }

    const valeur = this.formulaireRendezVous.getRawValue();

    const request: RendezVousCreateRequest = {
      patientUuid: this.patientUuid,
      dateHeureDebut: valeur.dateHeureDebut!,
      dureeMinutes: valeur.dureeMinutes!,
      typeRendezVous: valeur.typeRendezVous!,
      motif: valeur.motif!,
      note: valeur.note || undefined,
      ...(this.estMedecinIndependant()
        ? {}
        : { medecinUuid: valeur.medecinUuid! }),
    };

    this.enregistrementRendezVous.set(true);

    this.rendezVousService.creer(request).subscribe({
      next: () => {
        this.enregistrementRendezVous.set(false);
        this.afficherFormulaireRendezVous.set(false);
        this.formulaireRendezVous.reset();

        this.chargerRendezVous(0);
      },
      error: (error) => {
        this.enregistrementRendezVous.set(false);

        this.erreurAjoutRendezVous.set(
          error?.error?.message ??
          'Impossible de créer le rendez-vous.'
        );
      },
    });
  }

  afficherRendezVous(rendezVous: RendezVousResponse): void {
    this.rendezVousSelectionne.set(rendezVous);
  }

  fermerRendezVousDetail(): void {
    this.rendezVousSelectionne.set(null);
  }

  chargerMesuresCroissance(): void {
    if (!this.patientUuid) {
      return;
    }

    this.chargementCroissance.set(true);
    this.erreurCroissance.set(null);

    this.mesureCroissanceService
      .rechercherParPatient(this.patientUuid)
      .subscribe({
        next: (mesures) => {
          this.mesuresCroissance.set(
            [...mesures].sort(
              (a, b) =>
                new Date(a.dateMesure).getTime() -
                new Date(b.dateMesure).getTime()
            )
          );

          this.chargementCroissance.set(false);
        },
        error: () => {
          this.mesuresCroissance.set([]);
          this.erreurCroissance.set(
            'Impossible de charger les mesures de croissance.'
          );
          this.chargementCroissance.set(false);
        },
      });
  }

  readonly growthData = computed(() => {
    return this.mesuresCroissance()
      .slice(-12)
      .map((mesure) => ({
        date: mesure.dateMesure,
        label: this.formaterDateCroissance(mesure.dateMesure),
        poids: mesure.poidsKg ?? null,
        taille: mesure.tailleCm ?? null,
        perimetreCranien: mesure.perimetreCranienCm ?? null,
      }));
  });

  readonly derniereMesureCroissance = computed(() => {
    const mesures = this.mesuresCroissance();

    if (mesures.length === 0) {
      return null;
    }

    return mesures[mesures.length - 1];
  });

  readonly variationPoids = computed(() => {
    const mesures = this.mesuresCroissance()
      .filter((mesure) => mesure.poidsKg != null);

    if (mesures.length < 2) {
      return null;
    }

    const premiere = mesures[0].poidsKg!;
    const derniere = mesures[mesures.length - 1].poidsKg!;

    return derniere - premiere;
  });

  readonly variationTaille = computed(() => {
    const mesures = this.mesuresCroissance()
      .filter((mesure) => mesure.tailleCm != null);

    if (mesures.length < 2) {
      return null;
    }

    const premiere = mesures[0].tailleCm!;
    const derniere = mesures[mesures.length - 1].tailleCm!;

    return derniere - premiere;
  });

  private formaterVariation(valeur: number): string {
    return valeur.toFixed(2);
  }

  variationPoidsFormatee(): string | null {
    const variation = this.variationPoids();

    if (variation === null) {
      return null;
    }

    return this.formaterVariation(variation);
  }

  variationTailleFormatee(): string | null {
    const variation = this.variationTaille();

    if (variation === null) {
      return null;
    }

    return this.formaterVariation(variation);
  }

  private formaterDateCroissance(date: string): string {
    const valeur = new Date(date);

    return valeur
      .toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'short',
      })
      .replace('.', '');
  }

  private calculerPoints(
    mesures: ReturnType<typeof this.growthData>,
    propriete: 'poids' | 'taille'
  ): string {
    const valeurs = mesures
      .map((mesure, index) => ({
        index,
        valeur: mesure[propriete],
      }))
      .filter((item) => item.valeur != null);

    if (valeurs.length === 0) {
      return '';
    }

    const min = Math.min(...valeurs.map((item) => item.valeur!));
    const max = Math.max(...valeurs.map((item) => item.valeur!));

    const marge = Math.max((max - min) * 0.15, 1);
    const minimum = min - marge;
    const maximum = max + marge;

    const hauteur = 200;
    const largeur = 1000;

    return valeurs
      .map(({ index, valeur }) => {
        const x = mesures.length === 1
          ? largeur / 2
          : (index / (mesures.length - 1)) * largeur;

        const y = hauteur - (
          ((valeur! - minimum) / (maximum - minimum)) * hauteur
        );

        return `${x},${y}`;
      })
      .join(' ');
  }

  readonly growthHeightPoints = computed(() =>
    this.calculerPoints(this.growthData(), 'taille')
  );

  readonly growthWeightPoints = computed(() =>
    this.calculerPoints(this.growthData(), 'poids')
  );

  calculerPointY(
    mesures: ReturnType<typeof this.growthData>,
    propriete: 'poids' | 'taille',
    index: number
  ): number {
    const valeurs = mesures
      .map((mesure) => mesure[propriete])
      .filter((valeur): valeur is number => valeur != null);

    const valeur = mesures[index][propriete];

    if (valeur == null || valeurs.length === 0) {
      return 200;
    }

    const min = Math.min(...valeurs);
    const max = Math.max(...valeurs);

    const marge = Math.max((max - min) * 0.15, 1);
    const minimum = min - marge;
    const maximum = max + marge;

    return 200 - (
      ((valeur - minimum) / (maximum - minimum)) * 200
    );
  }

  calculerPointX(
    mesures: ReturnType<typeof this.growthData>,
    index: number
  ): number {
    if (mesures.length === 1) {
      return 500;
    }

    return (index / (mesures.length - 1)) * 1000;
  }

  private formulaireCroissanceValide(): boolean {
    const poids = this.formulaireCroissance.controls.poidsKg.value;
    const taille = this.formulaireCroissance.controls.tailleCm.value;
    const perimetre =
      this.formulaireCroissance.controls.perimetreCranienCm.value;

    return poids != null || taille != null || perimetre != null;
  }

  ouvrirAjoutMesureCroissance(): void {
    this.erreurAjoutCroissance.set(null);

    this.formulaireCroissance.reset({
      dateMesure: this.formaterDatePourInput(new Date()),
      poidsKg: null,
      tailleCm: null,
      perimetreCranienCm: null,
    });

    this.afficherFormulaireCroissance.set(true);
  }

  fermerFormulaireCroissance(): void {
    if (this.enregistrementCroissance()) {
      return;
    }

    this.afficherFormulaireCroissance.set(false);
    this.erreurAjoutCroissance.set(null);
  }

  private formaterDatePourInput(date: Date): string {
    const annee = date.getFullYear();
    const mois = String(date.getMonth() + 1).padStart(2, '0');
    const jour = String(date.getDate()).padStart(2, '0');
    const heures = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${annee}-${mois}-${jour}T${heures}:${minutes}`;
  }

  ajouterMesureCroissance(): void {
    if (!this.patientUuid) {
      return;
    }

    this.erreurAjoutCroissance.set(null);

    if (this.formulaireCroissance.invalid) {
      this.formulaireCroissance.markAllAsTouched();
      return;
    }

    if (!this.formulaireCroissanceValide()) {
      this.erreurAjoutCroissance.set(
        'Au moins une mesure de croissance doit être renseignée.'
      );
      return;
    }

    const valeur = this.formulaireCroissance.getRawValue();

    const request: CreerMesureCroissanceRequest = {
      patientUuid: this.patientUuid,
      dateMesure: valeur.dateMesure!,
      poidsKg: valeur.poidsKg,
      tailleCm: valeur.tailleCm,
      perimetreCranienCm: valeur.perimetreCranienCm,
    };

    this.enregistrementCroissance.set(true);

    this.mesureCroissanceService.creer(request).subscribe({
      next: () => {
        this.enregistrementCroissance.set(false);
        this.afficherFormulaireCroissance.set(false);
        this.formulaireCroissance.reset();

        this.chargerMesuresCroissance();
      },

      error: (error) => {
        this.enregistrementCroissance.set(false);

        this.erreurAjoutCroissance.set(
          error?.error?.message ??
          'Impossible d’enregistrer la mesure de croissance.'
        );
      },
    });
  }

  private chargerVaccinations(): void {
    const patientUuid = this.patient()?.uuid;

    if (!patientUuid) {
      return;
    }

    this.chargementVaccinations.set(true);
    this.erreurVaccinations.set(null);

    this.vaccinationService
      .rechercherParPatient(patientUuid)
      .subscribe({
        next: (vaccinations) => {
          this.vaccins.set(
            vaccinations.map((vaccination) =>
              this.toVaccin(vaccination)
            )
          );
          this.chargementVaccinations.set(false);
        },
        error: (error) => {
          console.error(
            'Erreur lors du chargement des vaccinations du patient.',
            error
          );

          this.vaccins.set([]);
          this.erreurVaccinations.set(
            'Impossible de charger les vaccinations du patient.'
          );
          this.chargementVaccinations.set(false);
        },
      });
  }

  private toVaccin(vaccination: VaccinationPatientResponse): Vaccin {
    return {
      id: vaccination.uuid,
      nom: vaccination.nomVaccin,
      dose: vaccination.numeroDose,
      datePrevue: vaccination.datePrevue,
      etat: vaccination.etatCode,
      etatUuid: vaccination.etatUuid,
      nouvelEtat: vaccination.etatCode,
      nouvelEtatUuid: vaccination.etatUuid,
      dateAdministration: vaccination.dateAdministration,
      numeroLot: vaccination.numeroLot,
      siteInjection: vaccination.siteInjection,
      motif: vaccination.remarque ?? '',
      horsCalendrier: vaccination.vaccinReferentielUuid === null,
    };
  }

  private rechercherEtatVaccination(code: EtatVaccination): EtatResponse | undefined {
    return this.etatsVaccination().find((etat) => etat.code === code);
  }

  ouvrirHistoriqueVaccination(vaccin: Vaccin): void {
    this.vaccinationHistoriqueSelectionnee.set(vaccin);
    this.afficherHistoriqueVaccination.set(true);
  }

  fermerHistoriqueVaccination(): void {
    this.afficherHistoriqueVaccination.set(false);
    this.vaccinationHistoriqueSelectionnee.set(null);
  }

  private chargerPrescriptions(): void {
    const patient = this.patient();

    if (!patient?.uuid) {
      return;
    }

    this.prescriptionsChargement.set(true);
    this.prescriptionsErreur.set(false);

    this.prescriptionService
      .rechercherParPatient(patient.uuid)
      .subscribe({
        next: (response) => {
          this.prescriptions.set(response.content);
          this.prescriptionsChargement.set(false);
        },
        error: (error) => {
          console.error(
            'Erreur lors du chargement des prescriptions.',
            error
          );

          this.prescriptions.set([]);
          this.prescriptionsErreur.set(true);
          this.prescriptionsChargement.set(false);
        },
      });
  }



  readonly historiqueMedical: HistoriqueMedical[] = [
    {
      date: '28/11/2026',
      type: 'Consultation',
      description: 'Toux persistante, traitement prescrit',
    },
    {
      date: '15/09/2026',
      type: 'Vaccination',
      description: 'Administration du vaccin Penta 2',
    },
    {
      date: '12/10/2026',
      type: 'Croissance',
      description: 'Contrôle du poids et de la taille',
    },
    {
      date: '18/08/2026',
      type: 'Consultation',
      description: 'Bilan pédiatrique préventif',
    },
  ];

  readonly actionsSuivi: ActionSuivi[] = [
    {
      type: 'vaccination',
      libelle: 'Vaccination ROR (2ème dose)',
      date: '15/12/2026',
    },
    {
      type: 'croissance',
      libelle: 'Contrôle croissance',
      date: '15/12/2026',
    },
  ];

  readonly activeTab = signal('overview');

  readonly tabs = [
    {
      id: 'overview',
      label: "Vue d'ensemble",
      icon: 'home',
    },
    {
      id: 'consultations',
      label: 'Consultations',
      icon: 'stethoscope',
    },
    {
      id: 'appointments',
      label: 'Rendez-vous',
      icon: 'appointment',
    },
    {
      id: 'growth',
      label: 'Croissance',
      icon: 'growth',
    },
    {
      id: 'vaccinations',
      label: 'Vaccinations',
      icon: 'vaccination',
    },
    {
      id: 'prescriptions',
      label: 'Prescriptions',
      icon: 'prescription',
    },
    {
      id: 'history',
      label: 'Historique',
      icon: 'history',
    },
  ];

  selectTab(tabId: string): void {
    this.activeTab.set(tabId);

    if (tabId === 'consultations') {
      this.chargerConsultations(0);
    }

    if (tabId === 'appointments') {
      this.chargerRendezVous(0);
    }

    if (tabId === 'growth' && this.mesuresCroissance().length === 0) {
      this.chargerMesuresCroissance();
    }

    if (tabId === 'vaccinations' && this.vaccins().length === 0) {
      this.chargerVaccinations();
    }

    if (tabId === 'prescriptions' && this.prescriptions().length === 0) {
      this.chargerPrescriptions();
    }
  }

  nouvelleConsultation(): void {
    if (!this.patientUuid) {
      return;
    }

    void this.router.navigate(
      ['/consultation/create'],
      {
        queryParams: {
          patientUuid: this.patientUuid,
        },
      }
    );
  }

  imprimerDossier(): void {
    window.print();
  }

  voirConsultations(): void {
    this.selectTab('consultations');
  }

  voirCalendrierVaccination(): void {
    this.selectTab('vaccinations');
  }

  voirRendezVous(): void {
    this.selectTab('appointments');
  }

  getVaccinStatusClass(vaccin: Vaccin): string {
    switch (vaccin.etat) {
      case 'ADMINISTREE':
        return 'vaccine-status vaccine-status--done';

      case 'A_FAIRE':
        return 'vaccine-status vaccine-status--pending';

      case 'EN_RETARD':
        return 'vaccine-status vaccine-status--late';

      case 'REPORTEE':
        return 'vaccine-status vaccine-status--postponed';

      default:
        return 'vaccine-status';
    }
  }

  getVaccinEtatLabel(etat: EtatVaccination): string {
    switch (etat) {
      case 'A_FAIRE':
        return 'À faire';

      case 'EN_RETARD':
        return 'En retard';

      case 'ADMINISTREE':
        return 'Administrée';

      case 'REPORTEE':
        return 'Reportée';

      case 'NON_FAITE':
        return 'Non faite';

      case 'REFUSEE':
        return 'Refuée';

    }
  }

  getVaccinEtatClass(etat: Vaccin['etat']): string {
    switch (etat) {
      case 'A_FAIRE':
        return 'vaccination-status vaccination-status--todo';

      case 'EN_RETARD':
        return 'vaccination-status vaccination-status--late';

      case 'ADMINISTREE':
        return 'vaccination-status vaccination-status--administered';

      case 'REPORTEE':
        return 'vaccination-status vaccination-status--postponed';

      default:
        return 'vaccination-status';
    }
  }

  getVaccinEtatIcon(etat: Vaccin['etat']): string {
    switch (etat) {
      case 'ADMINISTREE':
        return '✓';

      case 'A_FAIRE':
        return '◷';

      case 'EN_RETARD':
        return '!';

      case 'REPORTEE':
        return '↗';

      default:
        return '';
    }
  }

  changerEtatVaccin(vaccinId: string, nouvelEtat: Vaccin['etat'] | null): void {
    const etat = nouvelEtat
      ? this.rechercherEtatVaccination(nouvelEtat)
      : undefined;

    this.vaccins.update((vaccins) =>
      vaccins.map((vaccin) => {
        if (vaccin.id !== vaccinId) {
          return vaccin;
        }

        return {
          ...vaccin,
          nouvelEtat,
          nouvelEtatUuid: etat?.uuid ?? null,
          dateAdministration:
            nouvelEtat === 'ADMINISTREE'
              ? vaccin.dateAdministration ??
              this.formaterDateSimple(new Date())
              : nouvelEtat === 'A_FAIRE' ||
                nouvelEtat === 'EN_RETARD' ||
                nouvelEtat === 'NON_FAITE' ||
                nouvelEtat === 'REFUSEE'
                ? null
                : vaccin.dateAdministration,
        };
      })
    );
  }

  estEtatFinal(vaccin: Vaccin): boolean {
    return (vaccin.etat === 'ADMINISTREE' || vaccin.etat === 'NON_FAITE' || vaccin.etat === 'REFUSEE'
    );
  }

  modifierDateAdministration(vaccinId: string, dateAdministration: string): void {
    this.vaccins.update((vaccins) =>
      vaccins.map((vaccin) =>
        vaccin.id === vaccinId
          ? {
            ...vaccin,
            dateAdministration,
          }
          : vaccin
      )
    );
  }

  modifierMotif(vaccinId: string, motif: string): void {
    this.vaccins.update((vaccins) =>
      vaccins.map((vaccin) =>
        vaccin.id === vaccinId
          ? {
            ...vaccin,
            motif,
          }
          : vaccin
      )
    );
  }

  etatNecessiteMotif(etat: Vaccin['etat'] | null): boolean {
    return (etat === 'REPORTEE' || etat === 'NON_FAITE' || etat === 'REFUSEE');
  }

  etatNecessiteDateAdministration(etat: Vaccin['etat'] | null): boolean {
    return etat === 'ADMINISTREE';
  }

  enregistrerVaccinations(): void {
    const vaccins = this.vaccins();
    const invalide = vaccins.some((vaccin) => {
      if (!vaccin.nouvelEtatUuid) {
        return true;
      }
      if (this.etatNecessiteMotif(vaccin.nouvelEtat)) {
        return !vaccin.motif.trim();
      }
      if (this.etatNecessiteDateAdministration(vaccin.nouvelEtat)) {
        return !vaccin.dateAdministration;
      }
      return false;
    });

    if (invalide) {
      return;
    }

    const modifications = vaccins
      .filter((vaccin) => vaccin.nouvelEtatUuid)
      .filter(
        (vaccin) =>
          vaccin.nouvelEtatUuid !== vaccin.etatUuid ||
          vaccin.dateAdministration !== null ||
          vaccin.motif.trim() !== ''
      );

    if (modifications.length === 0) {
      return;
    }

    forkJoin(
      modifications.map((vaccin) =>
        this.vaccinationService.modifier(vaccin.id, {
          datePrevue: vaccin.datePrevue,
          dateAdministration: vaccin.dateAdministration,
          etatUuid: vaccin.nouvelEtatUuid!,
          numeroLot: vaccin.numeroLot,
          siteInjection: vaccin.siteInjection,
          remarque: vaccin.motif.trim() || null,
        })
      )
    ).subscribe({
      next: (responses) => {
        this.vaccins.set(responses.map((vaccination) => this.toVaccin(vaccination)));
        this.chargerVaccinations();
      },
      error: (error) => {
        console.error(
          'Erreur lors de l’enregistrement des vaccinations.',
          error
        );
      },
    });
  }

  readonly prochaineVaccination = computed(() => {
    const aujourdHui = new Date();
    aujourdHui.setHours(0, 0, 0, 0);

    return this.vaccins()
      .filter((vaccin) => {
        if (
          vaccin.etat === 'ADMINISTREE' ||
          vaccin.etat === 'NON_FAITE' ||
          vaccin.etat === 'REFUSEE'
        ) {
          return false;
        }

        const datePrevue = new Date(`${vaccin.datePrevue}T00:00:00`);

        return datePrevue >= aujourdHui;
      })
      .sort(
        (a, b) =>
          new Date(`${a.datePrevue}T00:00:00`).getTime() -
          new Date(`${b.datePrevue}T00:00:00`).getTime()
      )[0] ?? null;
  });

  ajouterVaccinHorsCalendrier(): void {
    const id = crypto.randomUUID();
    this.vaccins.update((vaccins) => [
      ...vaccins,
      {
        id,
        nom: 'Nouveau vaccin',
        dose: 1,
        datePrevue: this.formaterDateSimple(new Date()),

        etat: 'A_FAIRE',
        etatUuid: '',
        nouvelEtat: 'A_FAIRE',
        nouvelEtatUuid: null,

        dateAdministration: null,
        numeroLot: null,
        siteInjection: null,
        motif: '',

        horsCalendrier: true,
      },
    ]);
  }

  private formaterDateSimple(date: Date): string {
    const jour = String(date.getDate()).padStart(2, '0');
    const mois = String(date.getMonth() + 1).padStart(2, '0');
    const annee = date.getFullYear();

    return `${jour}/${mois}/${annee}`;
  }

  formaterDateVaccination(date: string): string {
    return this.formaterDateSimple(new Date(`${date}T00:00:00`));
  }

  getPrescriptionStatusClass(statut: Prescription['statut']): string {
    return statut === 'EN_COURS'
      ? 'prescription-status prescription-status--active'
      : 'prescription-status prescription-status--finished';
  }

  formaterDatePrescription(date: string): string {
    const valeur = new Date(date);

    if (Number.isNaN(valeur.getTime())) {
      return date;
    }

    const jour = String(valeur.getDate()).padStart(2, '0');
    const mois = String(valeur.getMonth() + 1).padStart(2, '0');
    const annee = valeur.getFullYear();

    return `${jour}/${mois}/${annee}`;
  }

  retourList(): void {
    window.history.back();
  }
}