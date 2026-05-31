import { Routes } from '@angular/router';
import { cityExistsGuard } from './core/guards/city-exists.guard';
import { unknownRouteGuard } from './core/guards/unknown-route.guard';

// Rutas de la app. Las vistas se cargan de forma diferida; la de detalle
// está protegida por el guard.
export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
    title: 'Clima en Vivo',
  },
  {
    path: 'detalle/:id',
    canActivate: [cityExistsGuard],
    loadComponent: () =>
      import('./features/detail/detail.component').then((m) => m.DetailComponent),
    title: 'Detalle del clima',
  },
  // Ruta desconocida: el guard avisa y redirige al dashboard.
  { path: '**', canActivate: [unknownRouteGuard], children: [] },
];
