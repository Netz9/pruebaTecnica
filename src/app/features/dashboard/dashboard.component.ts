import { Component, DestroyRef, OnInit, effect, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LucideAngularModule } from 'lucide-angular';
import { TranslateModule } from '@ngx-translate/core';
import {
  Subject,
  catchError,
  of,
  switchMap,
  tap,
  timer,
} from 'rxjs';

import { WeatherService } from '../../core/services/weather.service';
import { SettingsService } from '../../core/services/settings.service';
import { Weather } from '../../core/models/weather.model';
import { SearchBarComponent } from './components/search-bar/search-bar.component';
import { WeatherCardComponent } from './components/weather-card/weather-card.component';

const POLLING_INTERVAL_MS = 45_000;

// Vista principal. Orquesta la búsqueda y el polling de 45s, escribiendo el
// resultado en el WeatherService. Los switchMap anidados cancelan el timer y la
// petición de la ciudad previa, y takeUntilDestroyed cierra el flujo al salir
// de la vista.
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [LucideAngularModule, TranslateModule, SearchBarComponent, WeatherCardComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
  readonly weather = inject(WeatherService);
  private readonly settings = inject(SettingsService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly query$ = new Subject<string>();

  // true solo en el primer tick del timer, para distinguir búsqueda de refresco.
  private firstTick = true;

  // Última ciudad buscada, para re-consultarla al cambiar de idioma.
  private lastCity: string | null = null;

  constructor() {
    // Al cambiar el idioma se re-consulta la ciudad actual para actualizar su
    // descripción. No se ejecuta en el arranque.
    let firstRun = true;
    effect(() => {
      this.settings.lang();
      if (firstRun) {
        firstRun = false;
        return;
      }
      if (this.lastCity) {
        this.query$.next(this.lastCity);
      }
    });
  }

  ngOnInit(): void {
    this.query$
      .pipe(
        // Cambiar de ciudad cancela el timer y la petición de la anterior.
        switchMap((city) => {
          this.firstTick = true;
          return timer(0, POLLING_INTERVAL_MS).pipe(
            tap(() => {
              // El estado de carga se muestra solo en la primera carga; los
              // refrescos del polling son silenciosos.
              if (this.firstTick) this.weather.setLoading();
            }),
            // Cada tick cancela la petición anterior si seguía en curso, para
            // evitar respuestas en desorden.
            switchMap(() =>
              this.weather.fetchByCity(city).pipe(
                tap((data: Weather) => {
                  this.weather.setWeather(data, !this.firstTick);
                  this.firstTick = false;
                }),
                // Un error no corta el polling; solo se muestra si aún no hay
                // datos en pantalla.
                catchError((err: Error) => {
                  if (this.firstTick) this.weather.setError(err.message);
                  return of(null);
                })
              )
            )
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe();

    // Búsquedas pedidas desde fuera del dashboard mientras ya está montado.
    this.weather.searchRequests$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((city) => this.onSearch(city));

    // Ciudad seleccionada en el historial justo antes de navegar aquí. Tiene
    // prioridad sobre la reanudación de la ciudad anterior.
    const requested = (history.state as { searchCity?: string } | null)?.searchCity;
    if (requested) {
      this.onSearch(requested);
      return;
    }

    // Al volver al dashboard se reanuda el polling de la ciudad actual.
    const last = this.weather.current();
    if (last) {
      this.lastCity = last.city;
      this.query$.next(last.city);
    }
  }

  onSearch(city: string): void {
    this.lastCity = city;
    this.query$.next(city);
  }
}
