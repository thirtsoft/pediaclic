import { Routes } from '@angular/router';
import { MainLayoutComponent } from 'src/app/layout/app-layout/main-layout-component/main-layout-component';

export const CONSULTATION_ROUTES: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    children: [

      {
        path: '',
        loadComponent: () =>
          import('@features/consultation/pages/list-consultation-component/list-consultation-component')
            .then((m) => m.ListConsultationComponent)
      },

      {
        path: 'create',
        loadComponent: () =>
          import('@features/consultation/pages/nouvelle-consultation-component/nouvelle-consultation-component')
            .then((m) => m.NouvelleConsultationComponent)
      },

      {
        path: 'edit/:uuid',
        loadComponent: () =>
          import('@features/consultation/pages/editer-consultation-component/editer-consultation-component')
            .then((m) => m.EditerConsultationComponent)
      },


    ],
  },

];

