import { Routes } from '@angular/router';
import { MainLayoutComponent } from 'src/app/layout/app-layout/main-layout-component/main-layout-component';

export const PATIENT_ROUTES: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    children: [

      {
        path: '',
        loadComponent: () =>
          import('@features/patient/pages/patient-list-component/patient-list-component')
            .then((m) => m.PatientListComponent)
      },

      {
        path: 'create',
        loadComponent: () =>
          import('@features/patient/pages/ajouter-patient-component/ajouter-patient-component')
            .then((m) => m.AjouterPatientComponent)
      },

      {
        path: 'edit/:uuid',
        loadComponent: () =>
          import('@features/patient/pages/editer-patient-component/editer-patient-component')
            .then((m) => m.EditerPatientComponent)
      },

      {
        path: 'dossier/:uuid',
        loadComponent: () =>
          import('@features/patient/pages/dossier-patient-component/dossier-patient-component')
            .then((m) => m.DossierPatientComponent)
      },


    ],
  },

];

