import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { SettingsService } from '../services/settings.service';

// Interceptor HTTP para las peticiones a OpenWeather. Añade la API key, las
// unidades y el idioma a cada llamada, y traduce los errores de la API a
// mensajes para el usuario.
export const weatherInterceptor: HttpInterceptorFn = (req, next) => {
  const cfg = environment.openWeather;

  // Solo intercepta las peticiones a OpenWeather; el resto pasa sin cambios.
  const isWeatherApi = req.url.startsWith(cfg.baseUrl);
  if (!isWeatherApi) {
    return next(req);
  }

  // El idioma se lee en cada petición para aplicar siempre la última selección.
  const settings = inject(SettingsService);
  const translate = inject(TranslateService);

  const authReq = req.clone({
    setParams: {
      appid: cfg.apiKey,
      units: cfg.units,
      lang: settings.lang(),
    },
  });

  return next(authReq).pipe(
    catchError((err: HttpErrorResponse) =>
      throwError(() => new Error(translate.instant(mapHttpErrorKey(err))))
    )
  );
};

// Asocia el código HTTP con la clave de traducción del mensaje de error.
function mapHttpErrorKey(err: HttpErrorResponse): string {
  if (err.status === 0) return 'errors.offline';
  switch (err.status) {
    case 401:
      return 'errors.invalidKey';
    case 404:
      return 'errors.notFound';
    case 429:
      return 'errors.tooMany';
    default:
      return 'errors.generic';
  }
}
