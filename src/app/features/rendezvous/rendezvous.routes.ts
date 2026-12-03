import { Routes } from '@angular/router';
import { MainLayoutComponent } from 'src/app/layout/app-layout/main-layout-component/main-layout-component';

export const RENDEZVOUS_ROUTES: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    children: [

      {
        path: '',
        loadComponent: () =>
          import('@features/rendezvous/pages/list-rendezvous-component/list-rendezvous-component')
            .then((m) => m.ListRendezvousComponent)
      },

      {
        path: 'create',
        loadComponent: () =>
          import('@features/rendezvous/pages/create-rendezvous-component/create-rendezvous-component')
            .then((m) => m.CreateRendezvousComponent)
      },

      {
        path: 'edit/:uuid',
        loadComponent: () =>
          import('@features/rendezvous/pages/editer-rendezvous-component/editer-rendezvous-component')
            .then((m) => m.EditerRendezvousComponent)
      },

    ],
  },

];

