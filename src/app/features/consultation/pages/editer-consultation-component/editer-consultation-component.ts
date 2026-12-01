  import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';


export type TypeConsultation =
  | 'CONSULTATION_GENERALE'
  | 'URGENCE'
  | 'VISITE_CONTROLE'
  | 'SUIVI_CROISSANCE'
  | 'VACCINATION';

export type StatutConsultation = 'EN_COURS' | 'TERMINEE' | 'ANNULEE';

export interface PatientMock {
  uuid: string;
  nom: string;
  prenom: string;
  dateNaissance: string;
  ageLibelle: string;
  sexe: 'F' | 'M';
  groupeSanguin: string;
  dernierPoidsKg: number;
  allergies: string;
  nomTuteur: string;
  telephoneTuteur: string;
  derniereVisiteResume: string;
}

@Component({
  selector: 'app-editer-consultation-component',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './editer-consultation-component.html',
  styleUrl: './editer-consultation-component.scss',
})
export class EditerConsultationComponent {


  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  readonly patientsMock = signal<PatientMock[]>([
    {
      uuid: 'pat-awa-diop-001',
      nom: 'Diop',
      prenom: 'Awa',
      dateNaissance: '2026-02-16',
      ageLibelle: '9 mois 12 jours',
      sexe: 'F',
      groupeSanguin: 'B+',
      dernierPoidsKg: 8.5,
      allergies: 'Pénicilline',
      nomTuteur: 'Fatou Camara',
      telephoneTuteur: '+221 77 123 45 67',
      derniereVisiteResume: '14/10/2026 — Suivi mensuel : 8,1 kg, courbe régulière, RAS.',
    },
    {
      uuid: 'pat-moussa-fall-002',
      nom: 'Fall',
      prenom: 'Moussa',
      dateNaissance: '2026-03-28',
      ageLibelle: '8 mois 2 jours',
      sexe: 'M',
      groupeSanguin: 'O+',
      dernierPoidsKg: 8.2,
      allergies: '',
      nomTuteur: 'Aminata Sall',
      telephoneTuteur: '+221 78 456 78 90',
      derniereVisiteResume: '02/11/2026 — Fièvre passagère, contrôle normal.',
    },
    {
      uuid: 'pat-khady-ndiaye-003',
      nom: 'Ndiaye',
      prenom: 'Khady',
      dateNaissance: '2024-06-10',
      ageLibelle: '2 ans 5 mois',
      sexe: 'F',
      groupeSanguin: 'A+',
      dernierPoidsKg: 12.4,
      allergies: 'Arachide',
      nomTuteur: 'Oumar Ndiaye',
      telephoneTuteur: '+221 76 987 65 43',
      derniereVisiteResume: '20/08/2026 — Visite de routine et rappel vaccinal.',
    },
  ]);

  readonly selectedPatientUuid = signal<string>('pat-awa-diop-001');
  readonly showLastVisit = signal<boolean>(false);
  readonly statutActuel = signal<StatutConsultation>('EN_COURS');
  readonly feedbackMessage = signal<string | null>(null);

  readonly typesConsultation: { value: TypeConsultation; label: string }[] = [
    { value: 'CONSULTATION_GENERALE', label: 'Consultation générale' },
    { value: 'URGENCE', label: 'Urgence' },
    { value: 'VISITE_CONTROLE', label: 'Visite de contrôle' },
    { value: 'SUIVI_CROISSANCE', label: 'Suivi croissance' },
    { value: 'VACCINATION', label: 'Vaccination' },
  ];

  readonly patientActif = computed(() => {
    const id = this.selectedPatientUuid();
    return this.patientsMock().find((p) => p.uuid === id) ?? this.patientsMock()[0];
  });

  readonly form = this.fb.group({
    patientUuid: ['pat-awa-diop-001', Validators.required],
    typeConsultation: ['CONSULTATION_GENERALE' as TypeConsultation, Validators.required],
    dateConsultation: ['2026-11-30', Validators.required],
    rendezVousUuid: [''],

    poidsKg: [8.5 as number | null],
    tailleCm: [71 as number | null],
    perimetreCranienCm: [44.5 as number | null],
    temperatureCelsius: [37.1 as number | null],

    motif: ['Fièvre légère et toux', [Validators.required, Validators.maxLength(500)]],
    anamnese: ['Début des symptômes il y a 2 jours, entourage enrhumé'],
    examenClinique: ['Gorge légèrement rouge, auscultation pulmonaire normale'],
    diagnostic: ['Infection rhinopharyngée bénigne'],
    conduiteATenir: ['Hydratation, surveillance de la température, lavage nasal'],

    lignesOrdonnance: this.fb.array([
      this.creerLigneOrdonnance(
        'Paracétamol Sirop 100mg/ml',
        '1,3 ml / prise (15mg/kg)',
        '3x/jour',
        '5 jours'
      ),
      this.creerLigneOrdonnance(
        'Sérum physiologique',
        'Lavage nasal',
        '4x/jour',
        '5 jours'
      ),
    ]),

    prochainRdvLabel: ['Dans 1 mois'],
    prochainRdvDate: ['2026-12-30'],
  });

  get lignesOrdonnance(): FormArray {
    return this.form.controls.lignesOrdonnance;
  }

  constructor() {
    this.form.controls.patientUuid.valueChanges.subscribe((uuid) => {
      if (!uuid) return;
      this.selectedPatientUuid.set(uuid);
      const patient = this.patientsMock().find((p) => p.uuid === uuid);
      if (patient) {
        this.form.patchValue({ poidsKg: patient.dernierPoidsKg }, { emitEvent: false });
      }
    });
  }

  private creerLigneOrdonnance(
    medicament = '',
    posologie = '',
    frequence = '',
    duree = ''
  ) {
    return this.fb.group({
      medicament: [medicament],
      posologie: [posologie],
      frequence: [frequence],
      duree: [duree],
    });
  }

  ajouterMedicament(): void {
    this.lignesOrdonnance.push(this.creerLigneOrdonnance('', '', '2x/jour', '5 jours'));
  }

  supprimerMedicament(index: number): void {
    this.lignesOrdonnance.removeAt(index);
  }

  appliquerDelaiRdv(jours: number, label: string): void {
    const baseStr = this.form.controls.dateConsultation.value || '2026-11-30';
    const baseDate = new Date(`${baseStr}T12:00:00`);
    const cible = Number.isNaN(baseDate.getTime()) ? new Date() : baseDate;
    cible.setDate(cible.getDate() + jours);

    const yyyy = cible.getFullYear();
    const mm = String(cible.getMonth() + 1).padStart(2, '0');
    const dd = String(cible.getDate()).padStart(2, '0');

    this.form.patchValue({
      prochainRdvLabel: label,
      prochainRdvDate: `${yyyy}-${mm}-${dd}`,
    });
  }

  toggleLastVisit(): void {
    this.showLastVisit.update((v) => !v);
  }

  enregistrerBrouillon(): void {
    this.sauvegarder('EN_COURS');
  }

  cloturerConsultation(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.feedbackMessage.set('Veuillez renseigner les champs obligatoires (motif, type, date).');
      return;
    }
    this.sauvegarder('TERMINEE');
  }

  retourListe(): void {
    void this.router.navigate(['/consultation']);
  }

  private sauvegarder(statut: StatutConsultation): void {
    const raw = this.form.getRawValue();
    this.statutActuel.set(statut);

    const payload = {
      patientUuid: raw.patientUuid ?? this.patientActif().uuid,
      medecinUuid: 'med-dr-diallo-001',
      rendezVousUuid: raw.rendezVousUuid?.trim() ? raw.rendezVousUuid.trim() : null,
      dateConsultation: raw.dateConsultation ?? '',
      typeConsultation: raw.typeConsultation ?? 'CONSULTATION_GENERALE',
      statut,
      poidsKg: raw.poidsKg,
      tailleCm: raw.tailleCm,
      perimetreCranienCm: raw.perimetreCranienCm,
      temperatureCelsius: raw.temperatureCelsius,
      motif: raw.motif?.trim() ?? '',
      anamnese: raw.anamnese?.trim() ?? '',
      examenClinique: raw.examenClinique?.trim() ?? '',
      diagnostic: raw.diagnostic?.trim() ?? '',
      conduiteATenir: raw.conduiteATenir?.trim() ?? '',
      lignesOrdonnance: raw.lignesOrdonnance ?? [],
      suivi: {
        libelle: raw.prochainRdvLabel ?? '',
        dateRendezVous: raw.prochainRdvDate ?? '',
      },
    };

    console.log('Payload consultation & ordonnance (mock):', payload);

    this.feedbackMessage.set(
      statut === 'TERMINEE'
        ? `Consultation clôturée et ordonnance préparée pour ${this.patientActif().prenom} ${this.patientActif().nom}.`
        : `Brouillon enregistré pour ${this.patientActif().prenom} ${this.patientActif().nom}.`
    );
  }
}
