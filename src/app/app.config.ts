import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import {
  ArrowUp,
  Check,
  ChevronDown,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  Cloud,
  CloudSnow,
  Cloudy,
  Compass,
  Droplets,
  Eye,
  Gauge,
  Globe,
  History,
  Info,
  LucideAngularModule,
  MapPin,
  Search,
  TriangleAlert,
  X,
  Sun,
  SunMedium,
  Sunrise,
  Sunset,
  Thermometer,
  ThermometerSnowflake,
  ThermometerSun,
  Wind,
} from 'lucide-angular';

import { weatherInterceptor } from './core/interceptors/weather.interceptor';
import { routes } from './app.routes';

// Carga los archivos de traducción desde /assets/i18n/.
export function translateLoaderFactory(http: HttpClient): TranslateLoader {
  return new TranslateHttpLoader(http, './assets/i18n/', '.json');
}

export const appConfig: ApplicationConfig = {
  providers: [
    // withComponentInputBinding enlaza los params de ruta a los inputs.
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([weatherInterceptor])),
    // Traducciones de la interfaz. El idioma lo controla SettingsService.
    importProvidersFrom(
      TranslateModule.forRoot({
        defaultLanguage: 'en',
        loader: {
          provide: TranslateLoader,
          useFactory: translateLoaderFactory,
          deps: [HttpClient],
        },
      })
    ),
    // Se registran solo los íconos utilizados, para el tree-shaking.
    importProvidersFrom(
      LucideAngularModule.pick({
        Search,
        History,
        Globe,
        Check,
        ChevronDown,
        ArrowUp,
        Info,
        TriangleAlert,
        X,
        MapPin,
        Compass,
        Wind,
        Droplets,
        Gauge,
        Eye,
        Cloudy,
        Sunrise,
        Sunset,
        Thermometer,
        ThermometerSun,
        ThermometerSnowflake,
        Sun,
        SunMedium,
        Cloud,
        CloudRain,
        CloudDrizzle,
        CloudSnow,
        CloudFog,
        CloudLightning,
      })
    ),
  ],
};
