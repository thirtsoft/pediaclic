import { Routes } from '@angular/router';
import { MainLayoutComponent } from 'src/app/layout/app-layout/main-layout-component/main-layout-component';

export const MESURECROISSANCE_ROUTES: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    children: [

      {
        path: '',
        loadComponent: () =>
          import('@features/mesurcecroissance/pages/list-mesurecroissance-component/list-mesurecroissance-component')
            .then((m) => m.ListMesurecroissanceComponent)
      },

      {
        path: 'create',
        loadComponent: () =>
          import('@features/mesurcecroissance/pages/create-mesurecroissance-component/create-mesurecroissance-component')
            .then((m) => m.CreateMesurecroissanceComponent)
      },

      {
        path: 'edit/:uuid',
        loadComponent: () =>
          import('@features/mesurcecroissance/pages/editer-mesurecroissance-component/editer-mesurecroissance-component')
            .then((m) => m.EditerMesurecroissanceComponent)
      },


    ],
  },

];

