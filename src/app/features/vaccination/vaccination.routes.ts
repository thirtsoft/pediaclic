import { Routes } from '@angular/router';
import { MainLayoutComponent } from 'src/app/layout/app-layout/main-layout-component/main-layout-component';

export const VACCINATION_ROUTES: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    children: [

      {
        path: '',
        loadComponent: () =>
          import('@features/vaccination/pages/list-vaccination-component/list-vaccination-component')
            .then((m) => m.ListVaccinationComponent)
      },

      {
        path: 'create',
        loadComponent: () =>
          import('@features/vaccination/pages/create-vaccination-component/create-vaccination-component')
            .then((m) => m.CreateVaccinationComponent)
      },

      {
        path: 'edit/:uuid',
        loadComponent: () =>
          import('@features/vaccination/pages/edit-vaccination-component/edit-vaccination-component')
            .then((m) => m.EditVaccinationComponent)
      },

    ],
  },

];

