import { Injectable, computed, signal } from '@angular/core';
import { environment } from '../../../environments/environment';

export interface AppLanguage {
  code: string;
  label: string;
}

// Idiomas soportados. Cada uno tiene su archivo de traducción de UI en
// assets/i18n y se envía como parámetro `lang` a la API del clima.
export const LANGUAGES: AppLanguage[] = [
  { code: 'es', label: 'Español' },
  { code: 'en', label: 'English' },
  { code: 'pt_br', label: 'Português (BR)' },
  { code: 'fr', label: 'Français' },
  { code: 'de', label: 'Deutsch' },
  { code: 'it', label: 'Italiano' },
];

const SUPPORTED_CODES = LANGUAGES.map((l) => l.code);
const FALLBACK = 'en';

// Configuración de la app. El idioma elegido es la única fuente de verdad:
// define tanto el idioma de la API como el de la UI, y se guarda entre sesiones.
@Injectable({ providedIn: 'root' })
export class SettingsService {
  private static readonly STORAGE_KEY = 'app-lang';

  private readonly _lang = signal<string>(this.readInitialLang());

  // Idioma elegido. Se envía a la API del clima y lo usa la UI.
  readonly lang = this._lang.asReadonly();

  // Idioma de la UI, con inglés como respaldo si el código no está soportado.
  readonly uiLang = computed(() =>
    SUPPORTED_CODES.includes(this._lang()) ? this._lang() : FALLBACK
  );

  setLang(code: string): void {
    this._lang.set(code);
    try {
      localStorage.setItem(SettingsService.STORAGE_KEY, code);
    } catch {
      // El almacenamiento puede no estar disponible en modo privado; se ignora.
    }
  }

  private readInitialLang(): string {
    try {
      return localStorage.getItem(SettingsService.STORAGE_KEY) ?? environment.openWeather.lang;
    } catch {
      return environment.openWeather.lang;
    }
  }
}
