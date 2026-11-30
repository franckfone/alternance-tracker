import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  {
    path: 'login',
    canActivate: [guestGuard],
    title: 'Connexion · Alternance Tracker',
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    title: 'Inscription · Alternance Tracker',
    loadComponent: () => import('./features/auth/register/register').then((m) => m.Register),
  },
  {
    path: '',
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        title: 'Tableau de bord · Alternance Tracker',
        loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: 'applications',
        title: 'Mes candidatures · Alternance Tracker',
        loadComponent: () =>
          import('./features/applications/list/application-list').then((m) => m.ApplicationList),
      },
      {
        path: 'applications/new',
        title: 'Nouvelle candidature · Alternance Tracker',
        loadComponent: () =>
          import('./features/applications/form/application-form').then((m) => m.ApplicationForm),
      },
      {
        path: 'applications/:id',
        title: 'Modifier · Alternance Tracker',
        loadComponent: () =>
          import('./features/applications/form/application-form').then((m) => m.ApplicationForm),
      },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
