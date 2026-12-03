import { Routes } from '@angular/router';
import { MainLayoutComponent } from 'src/app/layout/app-layout/main-layout-component/main-layout-component';

export const PATIENT_ROUTES: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    children: [

      {
        path: 'medicaments',
        loadComponent: () =>
          import('@features/referentiel/pages/list-medicament-component/list-medicament-component')
            .then((m) => m.ListMedicamentComponent)
      },

      {
        path: 'medicament/create',
        loadComponent: () =>
          import('@features/referentiel/pages/ajout-edit-medicament-component/ajout-edit-medicament-component')
            .then((m) => m.AjoutEditMedicamentComponent)
      },

      {
        path: 'medicament/edit/:uuid',
        loadComponent: () =>
          import('@features/referentiel/pages/ajout-edit-medicament-component/ajout-edit-medicament-component')
            .then((m) => m.AjoutEditMedicamentComponent)
      },

    ],
  },

];

