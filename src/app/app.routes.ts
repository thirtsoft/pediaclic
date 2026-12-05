import { Routes } from '@angular/router';

import { authGuard } from '@core/guards/auth.guard';
import { guestGuard } from '@core/guards/guest.guard';

export const routes: Routes = [

  {
    path: '',
    loadChildren: () =>
      import('./features/website/website.routes')
        .then(m => m.WEBSITE_ROUTES)
  },

  {
    path: 'onboarding',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./features/onboarding/onboarding.routes')
        .then(m => m.ONBOARDING_ROUTES)
  },

  {
    path: 'patient',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./features/patient/patient.routes')
        .then(m => m.PATIENT_ROUTES)
  },

  {
    path: 'consultation',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./features/consultation/consultation.routes')
        .then(m => m.CONSULTATION_ROUTES)
  },

  {
    path: 'mesurecroissance',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./features/mesurcecroissance/mesure-croissance.routes')
        .then(m => m.MESURECROISSANCE_ROUTES)
  },

  {
    path: 'rendezvous',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./features/rendezvous/rendezvous.routes')
        .then(m => m.RENDEZVOUS_ROUTES)
  },

  {
    path: 'vaccination',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./features/vaccination/vaccination.routes')
        .then(m => m.VACCINATION_ROUTES)
  },

  {
    path: 'medecin',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./features/medecin/medecin.routes')
        .then(m => m.MEDECIN_ROUTES)
  },

  {
    path: 'cabinet-dashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import(
        '@features/cabinet/pages/cabinet-dashboard.component/cabinet-dashboard.component'
      ).then((m) => m.CabinetDashboardComponent)
  },

  {
    path: 'auth',
    canActivate: [guestGuard],
    loadChildren: () =>
      import('./features/auth/auth.routes')
        .then(m => m.AUTH_ROUTES)
  },

  {
    path: '**',
    redirectTo: ''
  },
];

export default routes;