import { Routes } from '@angular/router';
import { MainLayoutComponent } from 'src/app/layout/app-layout/main-layout-component/main-layout-component';

export const PRESCRIPTION_ROUTES: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    children: [

      {
        path: '',
        loadComponent: () =>
          import('@features/prescription/pages/list-prescription-component/list-prescription-component')
            .then((m) => m.ListPrescriptionComponent)
      },

      {
        path: 'create',
        loadComponent: () =>
          import('@features/prescription/pages/ajout-prescription-component/ajout-prescription-component')
            .then((m) => m.AjoutPrescriptionComponent)
      },

      {
        path: 'edit/:uuid',
        loadComponent: () =>
          import('@features/prescription/pages/edit-prescription-component/edit-prescription-component')
            .then((m) => m.EditPrescriptionComponent)
      },

    ],
  },

];

