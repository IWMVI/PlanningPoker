import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/inicio/pages/inicio/inicio.page').then((m) => m.InicioPage),
  },
  {
    path: 'sala/:codigo',
    loadComponent: () =>
      import('./features/sala/pages/sala/sala.page').then((m) => m.SalaPage),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
