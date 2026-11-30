import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';

import { GroupeSanguin } from '@core/models/patient/groupe-sanguin';
import { Sexe } from '@core/models/patient/sexe';
import { TypeRelation } from '@core/models/patient/type-relation';
import { PatientService } from '@features/patient/services/patient.service';

@Component({
  selector: 'app-editer-patient-component',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './editer-patient-component.html',
  styleUrl: './editer-patient-component.scss',
})
export class EditerPatientComponent implements OnInit {

  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly patientApi = inject(PatientService);
  private readonly destroyRef = inject(DestroyRef);

  readonly chargement = signal(true);
  readonly sauvegardeEnCours = signal(false);
  readonly erreur = signal<string | null>(null);

  readonly patientUuid = signal<string | null>(null);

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
        Validators.min(0.01)
      ],

      groupeSanguin: [
        null as GroupeSanguin | null
      ],

      allergies: [
        [] as string[]
      ],

      antecedentsNeonataux: [
        [] as string[]
      ]
    }),

    parents: this.fb.array([])
  });

  readonly allergieEnCours = this.fb.nonNullable.control('');

  readonly antecedentNeonatalEnCours = this.fb.nonNullable.control('');

  get parents(): FormArray {
    return this.form.controls.parents;
  }

  get allergies(): string[] {
    return this.form.controls.patient.controls.allergies.value ?? [];
  }

  get antecedentsNeonataux(): string[] {
    return this.form.controls.patient.controls.antecedentsNeonataux.value ?? [];
  }

  ngOnInit(): void {
    const uuid = this.route.snapshot.paramMap.get('uuid');

    if (!uuid) {
      this.erreur.set(
        'Identifiant du patient introuvable.'
      );

      this.chargement.set(false);
      return;
    }

    this.patientUuid.set(uuid);
    this.chargerPatient(uuid);
  }

  private chargerPatient(uuid: string): void {
    this.chargement.set(true);
    this.erreur.set(null);

    this.patientApi
      .getByUuid(uuid)
      .pipe(finalize(() => { this.chargement.set(false); }), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (patient) => {
          this.form.controls.patient.patchValue({
            nom: patient.nom,
            prenom: patient.prenom,
            dateNaissance: patient.dateNaissance,
            sexe: patient.sexe,
            poidsNaissanceKg: patient.poidsNaissanceKg,
            groupeSanguin: patient.groupeSanguin,
            allergies: [...(patient.allergies ?? [])],
            antecedentsNeonataux: [
              ...(patient.antecedentsNeonataux ?? [])
            ]
          });

          this.parents.clear();

          patient.parents.forEach((relation) => {
            this.parents.push(
              this.creerParentForm({
                uuid: relation.parent.uuid,
                relationUuid: relation.uuid,
                nom: relation.parent.nom,
                prenom: relation.parent.prenom,
                telephone: relation.parent.telephone,
                email: relation.parent.email,
                typeRelation: relation.typeRelation
              })
            );
          });
        },

        error: (error) => {
          console.error(
            'Erreur lors du chargement du patient',
            error
          );

          this.erreur.set(
            error?.error?.message ??
            'Impossible de charger les informations du patient.'
          );
        }
      });
  }

  private creerParentForm(parent?: {
    uuid: string;
    relationUuid: string;
    nom: string;
    prenom: string;
    telephone: string;
    email: string | null;
    typeRelation: TypeRelation;
  }) {
    return this.fb.group({
      uuid: [parent?.uuid ?? ''],
      relationUuid: [parent?.relationUuid ?? ''],

      nom: [
        parent?.nom ?? '',
        [
          Validators.required,
          Validators.maxLength(100)
        ]
      ],

      prenom: [
        parent?.prenom ?? '',
        [
          Validators.required,
          Validators.maxLength(100)
        ]
      ],

      telephone: [
        parent?.telephone ?? '',
        [
          Validators.required,
          Validators.maxLength(30)
        ]
      ],

      email: [
        parent?.email ?? '',
        [
          Validators.email,
          Validators.maxLength(180)
        ]
      ],

      typeRelation: [
        parent?.typeRelation ?? null,
        Validators.required
      ]
    });
  }

  ajouterParent(): void {
    this.parents.push(
      this.creerParentForm({
        uuid: '',
        relationUuid: '',
        nom: '',
        prenom: '',
        telephone: '',
        email: null,
        typeRelation: 'MERE'
      })
    );
  }

  supprimerParent(index: number): void {
    if (this.parents.length <= 1) {
      return;
    }

    this.parents.removeAt(index);
  }

  ajouterAllergie(event?: Event): void {
    event?.preventDefault();

    const valeur = this.allergieEnCours.value.trim();

    if (!valeur) {
      return;
    }

    const existe = this.allergies.some(
      allergie =>
        allergie.toLowerCase() === valeur.toLowerCase()
    );

    if (existe) {
      this.allergieEnCours.setValue('');
      return;
    }

    this.form.controls.patient.controls.allergies.setValue([
      ...this.allergies,
      valeur
    ]);

    this.allergieEnCours.setValue('');
  }

  supprimerAllergie(index: number): void {
    const allergies = [...this.allergies];

    allergies.splice(index, 1);

    this.form.controls.patient.controls.allergies.setValue(
      allergies
    );
  }

  ajouterAntecedentNeonatal(event?: Event): void {
    event?.preventDefault();

    const valeur =
      this.antecedentNeonatalEnCours.value.trim();

    if (!valeur) {
      return;
    }

    const existe = this.antecedentsNeonataux.some(
      antecedent =>
        antecedent.toLowerCase() === valeur.toLowerCase()
    );

    if (existe) {
      this.antecedentNeonatalEnCours.setValue('');
      return;
    }

    this.form.controls.patient.controls.antecedentsNeonataux
      .setValue([
        ...this.antecedentsNeonataux,
        valeur
      ]);

    this.antecedentNeonatalEnCours.setValue('');
  }

  supprimerAntecedentNeonatal(index: number): void {
    const antecedents = [
      ...this.antecedentsNeonataux
    ];

    antecedents.splice(index, 1);

    this.form.controls.patient.controls.antecedentsNeonataux
      .setValue(antecedents);
  }

  enregistrer(): void {
    this.erreur.set(null);

    if (this.form.invalid) {
      this.form.markAllAsTouched();

      this.erreur.set(
        'Veuillez vérifier les informations obligatoires.'
      );

      return;
    }

    const uuid = this.patientUuid();

    if (!uuid) {
      this.erreur.set(
        'Identifiant du patient introuvable.'
      );

      return;
    }

    const value = this.form.getRawValue();

    const request = {
      nom: value.patient.nom!.trim(),
      prenom: value.patient.prenom!.trim(),
      dateNaissance: value.patient.dateNaissance!,
      sexe: value.patient.sexe!,
      poidsNaissanceKg:
        value.patient.poidsNaissanceKg ?? null,
      groupeSanguin:
        value.patient.groupeSanguin ?? null,
      allergies: value.patient.allergies ?? [],
      antecedentsNeonataux:
        value.patient.antecedentsNeonataux ?? []
    };

    this.sauvegardeEnCours.set(true);

    this.patientApi
      .modifier(uuid, request)
      .pipe(
        finalize(() => {
          this.sauvegardeEnCours.set(false);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: () => {
          void this.router.navigate(['/patient']);
        },

        error: (error) => {
          console.error(
            'Erreur lors de la modification du patient',
            error
          );

          this.erreur.set(
            error?.error?.message ??
            'Une erreur est survenue lors de la modification du patient.'
          );
        }
      });
  }

  estInvalide(
    controlName: string,
    groupe: 'patient' | 'parent',
    index?: number
  ): boolean {

    if (groupe === 'patient') {
      const control =
        this.form.controls.patient.get(controlName);

      return !!control &&
        control.invalid &&
        (control.touched || control.dirty);
    }

    if (index === undefined) {
      return false;
    }

    const control =
      this.parents.at(index).get(controlName);

    return !!control &&
      control.invalid &&
      (control.touched || control.dirty);
  }

  annuler(): void {
    void this.router.navigate(['/patient']);
  }
}