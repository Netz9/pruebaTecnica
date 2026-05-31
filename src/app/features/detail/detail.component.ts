import { Component, DestroyRef, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { TranslateModule } from '@ngx-translate/core';
import { catchError, combineLatest, interval, of, switchMap, tap } from 'rxjs';
import { WeatherService } from '../../core/services/weather.service';
import { SettingsService } from '../../core/services/settings.service';
import { NotificationService } from '../../core/services/notification.service';
import { Weather } from '../../core/models/weather.model';
import { TemperaturePipe } from '../../shared/pipes/temperature.pipe';
import { WindDirectionPipe } from '../../shared/pipes/wind-direction.pipe';
import { WeatherLucidePipe } from '../../shared/pipes/weather-lucide.pipe';
import { CityTimePipe } from '../../shared/pipes/city-time.pipe';
import { RelativeTimePipe } from '../../shared/pipes/relative-time.pipe';

// Vista de detalle. Muestra las métricas extendidas de la ciudad. Recibe el
// `id` por la ruta; si la ciudad no está en el estado tras una recarga, la
// recupera de la API por su id.
@Component({
  selector: 'app-detail',
  standalone: true,
  imports: [
    RouterLink,
    LucideAngularModule,
    TranslateModule,
    TemperaturePipe,
    WindDirectionPipe,
    WeatherLucidePipe,
    CityTimePipe,
    RelativeTimePipe,
  ],
  templateUrl: './detail.component.html',
  styleUrl: './detail.component.scss',
})
export class DetailComponent {
  private readonly weather = inject(WeatherService);
  private readonly settings = inject(SettingsService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  // Idioma de UI, que se pasa al pipe relativeTime.
  readonly uiLang = this.settings.uiLang;

  // `id` enlazado al parámetro de ruta como signal input. Debe llamarse `id`
  // para coincidir con el nombre del parámetro.
  readonly id = input('');

  readonly loading = signal(false);

  // Reloj para el texto "actualizado hace X".
  readonly now = signal(Date.now());

  // Resuelve el clima del id. Si está en el estado lo muestra al instante; si
  // no, lo pide a la API. Reacciona también al cambio de idioma.
  readonly data = toSignal(
    combineLatest([toObservable(this.id), toObservable(this.settings.lang)]).pipe(
      switchMap(([id]) => {
        const fromState =
          this.weather.current()?.id === id
            ? this.weather.current()
            : this.weather.findInHistory(id);

        const cityId = Number(id);
        if (!Number.isFinite(cityId)) {
          this.fail();
          return of(null);
        }

        this.loading.set(!fromState);
        return this.weather.fetchById(cityId).pipe(
          tap(() => this.loading.set(false)),
          catchError(() => {
            this.loading.set(false);
            if (!fromState) this.fail();
            return of(fromState ?? null);
          })
        );
      })
    ),
    { initialValue: null }
  );

  constructor() {
    interval(1000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.now.set(Date.now()));
  }

  private fail(): void {
    this.notifications.show('errors.cityNotInState', 'error');
    this.router.navigate(['/']);
  }
}
