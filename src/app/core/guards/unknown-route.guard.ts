import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { NotificationService } from '../services/notification.service';

// Maneja las rutas desconocidas: avisa de que la página no existe y redirige
// al dashboard.
export const unknownRouteGuard: CanActivateFn = () => {
  const router = inject(Router);
  const notifications = inject(NotificationService);

  notifications.show('errors.pageNotFound', 'error');
  return router.createUrlTree(['/']);
};
