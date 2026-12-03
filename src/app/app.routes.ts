import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin.guard';
import { authGuard, guestGuard } from './core/guards/auth.guard';
import { MainLayoutComponent } from './core/layout/main-layout.component';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/login.component').then((m) => m.LoginComponent),
  },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'repertoires',
      },
      {
        path: 'repertoires',
        loadComponent: () =>
          import('./features/repertoires/repertoires-list.component').then(
            (m) => m.RepertoiresListComponent
          ),
      },
      {
        path: 'repertoires/:id',
        loadComponent: () =>
          import('./features/repertoires/repertoire-detail.component').then(
            (m) => m.RepertoireDetailComponent
          ),
      },
      {
        path: 'songs',
        loadComponent: () =>
          import('./features/songs/songs.component').then((m) => m.SongsComponent),
      },
      {
        path: 'cadastros',
        loadComponent: () =>
          import('./features/cadastros/cadastros.component').then((m) => m.CadastrosComponent),
      },
      {
        path: 'cadastros/usuarios',
        canActivate: [adminGuard],
        data: { tab: 'usuarios' },
        loadComponent: () =>
          import('./features/cadastros/cadastros.component').then((m) => m.CadastrosComponent),
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'repertoires',
  },
];
