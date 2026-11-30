import { Component, inject, signal } from '@angular/core';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';

import { GroupeSanguin } from '@core/models/patient/groupe-sanguin';
import { Sexe } from '@core/models/patient/sexe';
import { TypeRelation } from '@core/models/patient/type-relation';
import { PatientService } from '@features/patient/services/patient.service';
import { CreerPatientRequest } from '@core/models/patient/create-patient-request';

@Component({
  selector: 'app-ajouter-patient-component',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './ajouter-patient-component.html',
  styleUrl: './ajouter-patient-component.scss',
})
export class AjouterPatientComponent {

  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly patientApi = inject(PatientService);

  readonly sauvegardeEnCours = signal(false);
  readonly erreur = signal<string | null>(null);

  readonly sexes: { value: Sexe; label: string }[] = [
    {
      value: 'MASCULIN',
      label: 'Masculin'
    },
    {
      value: 'FEMININ',
      label: 'Féminin'
    }
  ];

  readonly groupesSanguins: {
    value: GroupeSanguin;
    label: string;
  }[] = [
      {
        value: 'A+',
        label: 'A+'
      },
      {
        value: 'A-',
        label: 'A-'
      },
      {
        value: 'B+',
        label: 'B+'
      },
      {
        value: 'B-',
        label: 'B-'
      },
      {
        value: 'AB+',
        label: 'AB+'
      },
      {
        value: 'AB-',
        label: 'AB-'
      },
      {
        value: 'O+',
        label: 'O+'
      },
      {
        value: 'O-',
        label: 'O-'
      },
      {
        value: 'Inconnu',
        label: 'Inconnu'
      }
    ];

  readonly typesRelation: {
    value: TypeRelation;
    label: string;
  }[] = [
      {
        value: 'PERE',
        label: 'Père'
      },
      {
        value: 'MERE',
        label: 'Mère'
      },
      {
        value: 'TUTEUR',
        label: 'Tuteur'
      },
      {
        value: 'TUTRICE',
        label: 'Tutrice'
      },
      {
        value: 'GRAND_PARENT',
        label: 'Grand-parent'
      }
    ];

  readonly form = this.fb.group({
    patient: this.fb.group({
      nom: [
        '',
        [
          Validators.required,
          Validators.maxLength(100)
        ]
      ],

      prenom: [
        '',
        [
          Validators.required,
          Validators.maxLength(100)
        ]
      ],

      dateNaissance: [
        '',
        Validators.required
      ],

      sexe: [
        null as Sexe | null,
        Validators.required
      ],

      poidsNaissanceKg: [
        null as number | null,
        [
          Validators.min(0.01)
        ]
      ],

      groupeSanguin: [null as GroupeSanguin | null],

      allergieEnSaisie: [''],

      antecedentNeonatalEnSaisie: ['']
    }),

    allergies: this.fb.control<string[]>([]),

    antecedentsNeonataux: this.fb.control<string[]>([]),

    parents: this.fb.array([this.creerParentForm()])
  });

  get parents(): FormArray {
    return this.form.controls.parents;
  }

  get allergies(): string[] {
    return this.form.controls.allergies.value ?? [];
  }

  get antecedentsNeonataux(): string[] {
    return this.form.controls.antecedentsNeonataux.value ?? [];
  }

  ajouterAllergie(): void {
    const control = this.form.controls.patient.controls.allergieEnSaisie;
    const valeur = control.value?.trim();

    if (!valeur) {
      return;
    }

    const allergies = this.allergies;

    const existeDeja = allergies.some(
      allergie => allergie.toLocaleLowerCase() === valeur.toLocaleLowerCase()
    );

    if (!existeDeja) {
      this.form.controls.allergies.setValue([
        ...allergies,
        valeur
      ]);
    }

    control.setValue('');
    control.markAsUntouched();
  }

  supprimerAllergie(index: number): void {
    const allergies = [...this.allergies];

    allergies.splice(index, 1);

    this.form.controls.allergies.setValue(allergies);
  }

  ajouterAntecedentNeonatal(): void {
    const control = this.form.controls.patient.controls.antecedentNeonatalEnSaisie;
    const valeur = control.value?.trim();

    if (!valeur) {
      return;
    }

    const antecedents = this.antecedentsNeonataux;

    const existeDeja = antecedents.some(
      antecedent => antecedent.toLocaleLowerCase() === valeur.toLocaleLowerCase());

    if (!existeDeja) {
      this.form.controls.antecedentsNeonataux.setValue([
        ...antecedents,
        valeur
      ]);
    }

    control.setValue('');
    control.markAsUntouched();
  }

  supprimerAntecedentNeonatal(index: number): void {
    const antecedents = [...this.antecedentsNeonataux];

    antecedents.splice(index, 1);

    this.form.controls.antecedentsNeonataux.setValue(antecedents);
  }

  gererEntreeAllergie(event: Event): void {
    const keyboardEvent = event as KeyboardEvent;

    if (keyboardEvent.key !== 'Enter') {
      return;
    }

    keyboardEvent.preventDefault();

    this.ajouterAllergie();
  }

  gererEntreeAntecedent(event: Event): void {
    const keyboardEvent = event as KeyboardEvent;

    if (keyboardEvent.key !== 'Enter') {
      return;
    }

    keyboardEvent.preventDefault();

    this.ajouterAntecedentNeonatal();
  }

  ajouterParent(): void {
    this.parents.push(this.creerParentForm());
  }

  supprimerParent(index: number): void {
    if (this.parents.length <= 1) {
      return;
    }

    this.parents.removeAt(index);
  }

  annuler(): void {
    void this.router.navigate(['/patient']);
  }

  enregistrer(): void {
    this.erreur.set(null);

    this.ajouterAllergie();
    this.ajouterAntecedentNeonatal();

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.erreur.set('Veuillez vérifier les informations obligatoires.');
      return;
    }

    const value = this.form.getRawValue();

    const patient = value.patient;

    const request: CreerPatientRequest = {
      nom: patient.nom!.trim(),
      prenom: patient.prenom!.trim(),
      dateNaissance: patient.dateNaissance!,
      sexe: patient.sexe!,
      poidsNaissanceKg: patient.poidsNaissanceKg ?? null,
      groupeSanguin: patient.groupeSanguin ?? null,
      statutSuivi: 'ACTIF',
      dateChangementStatut: null,
      motifStatut: null,
      allergies: value.allergies ?? [],
      antecedentsNeonataux: value.antecedentsNeonataux ?? [],

      parents: value.parents.map(parent => ({
        parent: {
          nom: parent.nom!.trim(),
          prenom: parent.prenom!.trim(),
          telephone: parent.telephone!.trim(),
          email: parent.email?.trim() || null,
          adresse: parent.adresse?.trim() || null
        },

        relation: {
          typeRelation: parent.typeRelation!
        }
      }))
    };

    this.sauvegardeEnCours.set(true);

    this.patientApi
      .creer(request)
      .pipe(finalize(() => { this.sauvegardeEnCours.set(false); }))
      .subscribe({
        next: () => {
          void this.router.navigate(['/patient']);
        },

        error: (error) => {
          console.error('Erreur lors de la création du patient', error);

          this.erreur.set(
            error?.error?.message ?? 'Une erreur est survenue lors de l’enregistrement du patient.'
          );
        }
      });
  }

  estInvalide(controlName: string, groupe: 'patient' | 'parent', index?: number): boolean {

    if (groupe === 'patient') {
      const control = this.form.controls.patient.get(controlName);
      return !!control && control.invalid && (control.touched || control.dirty);
    }

    if (index === undefined) {
      return false;
    }

    const control = this.parents.at(index).get(controlName);
    return !!control && control.invalid && (control.touched || control.dirty);
  }

  private creerParentForm() {
    return this.fb.group({
      nom: [
        '',
        [
          Validators.required,
          Validators.maxLength(100)
        ]
      ],

      prenom: [
        '',
        [
          Validators.required,
          Validators.maxLength(100)
        ]
      ],

      telephone: [
        '',
        [
          Validators.required,
          Validators.maxLength(30)
        ]
      ],

      email: [
        '',
        [
          Validators.email,
          Validators.maxLength(180)
        ]
      ],

      adresse: [
        '',
        [
          Validators.maxLength(180)
        ]
      ],

      typeRelation: [
        null as TypeRelation | null,
        Validators.required
      ]
    });
  }
}