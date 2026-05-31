import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, Subject, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { OpenWeatherResponse, Weather } from '../models/weather.model';

// Estado de la petición, usado para los estados de la UI.
export type WeatherStatus = 'idle' | 'loading' | 'success' | 'error';

const HISTORY_LIMIT = 5;

// Almacén central del clima. Realiza las llamadas HTTP y devuelve observables
// para que el llamador los orqueste, y mantiene el estado global en signals:
// clima actual, historial y estado de la petición.
@Injectable({ providedIn: 'root' })
export class WeatherService {
  private readonly http = inject(HttpClient);
  private readonly config = environment.openWeather;

  // Estado mutable, modificado únicamente por el servicio.
  private readonly _current = signal<Weather | null>(null);
  private readonly _status = signal<WeatherStatus>('idle');
  private readonly _error = signal<string | null>(null);
  private readonly _history = signal<Weather[]>([]);

  // Estado de solo lectura para el resto de la app.
  readonly current = this._current.asReadonly();
  readonly status = this._status.asReadonly();
  readonly error = this._error.asReadonly();
  readonly history = this._history.asReadonly();

  readonly isLoading = computed(() => this._status() === 'loading');
  readonly hasData = computed(() => this._current() !== null);

  // Canal de búsquedas. Permite que componentes fuera del dashboard, como el
  // historial del header, soliciten una búsqueda sin acoplarse al dashboard.
  private readonly _searchRequests = new Subject<string>();
  readonly searchRequests$ = this._searchRequests.asObservable();

  requestSearch(city: string): void {
    this._searchRequests.next(city);
  }

  // Pide el clima por nombre de ciudad. Devuelve un observable para que el
  // llamador decida cómo orquestar el flujo y la cancelación.
  fetchByCity(city: string): Observable<Weather> {
    return this.http
      .get<OpenWeatherResponse>(`${this.config.baseUrl}/weather`, {
        params: { q: city.trim() },
      })
      .pipe(map((raw) => this.toDomain(raw)));
  }

  // Pide el clima por coordenadas.
  fetchByCoords(lat: number, lon: number): Observable<Weather> {
    return this.http
      .get<OpenWeatherResponse>(`${this.config.baseUrl}/weather`, {
        params: { lat, lon },
      })
      .pipe(map((raw) => this.toDomain(raw)));
  }

  // Pide el clima por el id numérico de ciudad de OpenWeather. Se usa para
  // recuperar el detalle tras un reload, cuando el estado se ha vaciado.
  fetchById(cityId: number): Observable<Weather> {
    return this.http
      .get<OpenWeatherResponse>(`${this.config.baseUrl}/weather`, {
        params: { id: cityId },
      })
      .pipe(map((raw) => this.toDomain(raw)));
  }

  setLoading(): void {
    this._status.set('loading');
    this._error.set(null);
  }

  // Fija el clima actual y lo añade al historial. `fromPolling` evita tocar el
  // historial en los refrescos silenciosos.
  setWeather(weather: Weather, fromPolling = false): void {
    this._current.set(weather);
    this._status.set('success');
    this._error.set(null);
    if (!fromPolling) {
      this.pushToHistory(weather);
    }
  }

  setError(message: string): void {
    this._status.set('error');
    this._error.set(message);
  }

  // Busca una ciudad en el historial por id.
  findInHistory(id: string): Weather | undefined {
    return this._history().find((w) => w.id === id);
  }

  // Añade al historial: sin duplicados, más reciente primero, máximo 5.
  private pushToHistory(weather: Weather): void {
    this._history.update((list) => {
      const withoutDup = list.filter((w) => w.id !== weather.id);
      return [weather, ...withoutDup].slice(0, HISTORY_LIMIT);
    });
  }

  // Mapea la respuesta cruda al modelo de dominio.
  private toDomain(raw: OpenWeatherResponse): Weather {
    const w = raw.weather[0];
    return {
      // El id se basa en el identificador numérico de ciudad, estable entre
      // idiomas, en vez del nombre traducido, para no duplicar la ciudad en el
      // historial.
      id: String(raw.id),
      cityId: raw.id,
      city: raw.name,
      country: raw.sys.country,

      lat: raw.coord.lat,
      lon: raw.coord.lon,

      conditionId: w?.id ?? 800,
      condition: w?.main ?? '',
      description: w?.description ?? '',
      iconCode: w?.icon ?? '01d',

      temp: raw.main.temp,
      feelsLike: raw.main.feels_like,
      tempMin: raw.main.temp_min,
      tempMax: raw.main.temp_max,

      humidity: raw.main.humidity,
      pressure: raw.main.pressure,
      seaLevel: raw.main.sea_level ?? null,
      groundLevel: raw.main.grnd_level ?? null,
      visibility: raw.visibility,
      cloudiness: raw.clouds.all,

      windSpeed: raw.wind.speed,
      windDeg: raw.wind.deg,
      windGust: raw.wind.gust ?? null,

      rain1h: raw.rain?.['1h'] ?? null,
      snow1h: raw.snow?.['1h'] ?? null,

      sunrise: raw.sys.sunrise,
      sunset: raw.sys.sunset,
      timezone: raw.timezone,
      measuredAt: raw.dt,

      updatedAt: Date.now(),
    };
  }
}
