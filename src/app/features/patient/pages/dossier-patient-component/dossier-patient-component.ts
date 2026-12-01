import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ConsultationListeResponse } from '@core/models/consultation/consultation-list-response.model';
import { ConsultationPatientRechercheRequest } from '@core/models/consultation/consultation-patient-recherche-request.model';
import { StatutConsultation } from '@core/models/consultation/statut-consultation.model';
import { TypeConsultation } from '@core/models/consultation/type-consultation.model';
import { PatientResponse } from '@core/models/patient/patient-response';
import { RelationParentPatientResponse } from '@core/models/patient/relation-parent-patient-response';
import { ConsultationService } from '@features/consultation/service/consultation.service';
import { PatientService } from '@features/patient/services/patient.service';

interface Vaccin {
  nom: string;
  statut: 'FAIT' | 'A_PREVOIR';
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

@Component({
  selector: 'app-dossier-patient-component',
  standalone: true,
  imports: [],
  templateUrl: './dossier-patient-component.html',
  styleUrl: './dossier-patient-component.scss',
})
export class DossierPatientComponent implements OnInit {

  private readonly route = inject(ActivatedRoute);
  private readonly patientService = inject(PatientService);
  private readonly consultationService = inject(ConsultationService);
  private readonly router = inject(Router);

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

  patientUuid: string = '';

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
      },
      error: () => {
        this.erreur.set(
          'Impossible de charger les informations du patient.'
        );
        this.chargement.set(false);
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

    let annees =
      aujourdHui.getFullYear() - naissance.getFullYear();

    let mois =
      aujourdHui.getMonth() - naissance.getMonth();

    if (
      mois < 0 ||
      (mois === 0 &&
        aujourdHui.getDate() < naissance.getDate())
    ) {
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

          this.erreurConsultations.set('Impossible de charger les consultations du patient.');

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
    return Math.min((this.consultationPage() + 1) * this.consultationSize(), this.consultationTotalElements());
  }

  formatDateConsultation(date: string): string {
    if (!date) {
      return '—';
    }

    const valeur = new Date(date);

    if (Number.isNaN(valeur.getTime())) {
      return date;
    }

    return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', }).format(valeur);
  }

  getTypeConsultationLabel(type: ConsultationListeResponse['typeConsultation']): string {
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

  getStatutConsultationLabel(statut: ConsultationListeResponse['statutConsultation']): string {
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

  getStatutConsultationClass(statut: ConsultationListeResponse['statutConsultation']): string {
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
    console.log('Consultation sélectionnée :', consultation);
  }


  readonly consultationCount = signal(5);
  readonly vaccinationProgress = signal(85);

  /*

  readonly consultations: ConsultationHistorique[] = [
    {
      date: '28/11/2026',
      statut: 'Terminée',
      type: 'Suivi',
      description: 'Toux persistante, traitement prescrit',
    },
    {
      date: '12/10/2026',
      statut: 'Terminée',
      type: 'Consultation',
      description: 'Contrôle croissance',
    },
    {
      date: '15/09/2026',
      statut: 'Terminée',
      type: 'Vaccination',
      description: 'Penta 2',
    },
    {
      date: '18/08/2026',
      statut: 'Terminée',
      type: 'Préventive',
      description: 'Bilan pédiatrique',
    },
    {
      date: '20/06/2026',
      statut: 'Terminée',
      type: 'Suivi',
      description: 'Suivi général de l’enfant',
    },
  ];
  */

  readonly vaccins: Vaccin[] = [
    {
      nom: 'BCG',
      statut: 'FAIT',
    },
    {
      nom: 'Penta 1',
      statut: 'FAIT',
    },
    {
      nom: 'Penta 2',
      statut: 'FAIT',
    },
    {
      nom: 'ROR',
      statut: 'FAIT',
    },
    {
      nom: 'ROR (2ème dose)',
      statut: 'A_PREVOIR',
    },
  ];

  readonly prescriptions: Prescription[] = [
    {
      date: '28/11/2026',
      medicament: 'Amoxicilline 250 mg/5 ml',
      posologie: '5 ml 3×/jour',
      duree: '7 jours',
      statut: 'EN_COURS',
    },
    {
      date: '12/10/2026',
      medicament: 'Paracétamol 250 mg',
      posologie: '1 dose si fièvre',
      duree: '3 jours',
      statut: 'TERMINEE',
    },
  ];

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

  readonly growthData = [
    { mois: 'Déc.', poids: 15.8, taille: 102 },
    { mois: 'Jan.', poids: 15.9, taille: 102.5 },
    { mois: 'Fév.', poids: 16.0, taille: 103 },
    { mois: 'Mar.', poids: 16.1, taille: 103.2 },
    { mois: 'Avr.', poids: 16.2, taille: 103.4 },
    { mois: 'Mai.', poids: 16.3, taille: 103.6 },
    { mois: 'Juin.', poids: 16.5, taille: 103.8 },
    { mois: 'Juil.', poids: 16.5, taille: 104 },
    { mois: 'Août.', poids: 16.6, taille: 104.1 },
    { mois: 'Sept.', poids: 16.7, taille: 104.3 },
    { mois: 'Oct.', poids: 16.8, taille: 104.5 },
    { mois: 'Nov.', poids: 16.8, taille: 104.8 },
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
  }


  nouvelleConsultation(): void {
    if (!this.patientUuid) {
      return;
    }

    void this.router.navigate(
      ['/consultation/create'],
      {
        queryParams: { patientUuid: this.patientUuid }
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
    console.log('Ouverture des rendez-vous du patient');
  }

  /*   afficherConsultation(consultation: ConsultationHistorique): void {
      console.log('Consultation sélectionnée :', consultation);
    } */

  getVaccinStatusClass(vaccin: Vaccin): string {
    return vaccin.statut === 'FAIT'
      ? 'vaccine-status vaccine-status--done'
      : 'vaccine-status vaccine-status--pending';
  }

  getPrescriptionStatusClass(
    statut: Prescription['statut']
  ): string {
    return statut === 'EN_COURS'
      ? 'prescription-status prescription-status--active'
      : 'prescription-status prescription-status--finished';
  }

  retourList(): void {
    window.history.back();
  }
}