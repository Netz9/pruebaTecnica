import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { NotificationService } from '../services/notification.service';

// Protege la ruta de detalle: el id debe ser un identificador de ciudad
// numérico válido. Si es un valor manipulado o sin sentido, avisa y redirige al
// dashboard. El componente de detalle se encarga de resolver el dato, ya sea
// desde el estado o desde la API.
export const cityExistsGuard: CanActivateFn = (route) => {
  const router = inject(Router);
  const notifications = inject(NotificationService);

  const id = route.paramMap.get('id');
  const isValidId = !!id && /^\d+$/.test(id);

  if (isValidId) {
    return true;
  }

  notifications.show('errors.cityNotInState', 'error');
  return router.createUrlTree(['/']);
};
