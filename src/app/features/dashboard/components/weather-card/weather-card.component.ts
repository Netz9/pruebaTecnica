import { Component, DestroyRef, Input, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { TranslateModule } from '@ngx-translate/core';
import { interval } from 'rxjs';
import { Weather } from '../../../../core/models/weather.model';
import { SettingsService } from '../../../../core/services/settings.service';
import { TemperaturePipe } from '../../../../shared/pipes/temperature.pipe';
import { WeatherLucidePipe } from '../../../../shared/pipes/weather-lucide.pipe';
import { RelativeTimePipe } from '../../../../shared/pipes/relative-time.pipe';

// Tarjeta del clima actual. Muestra el dato recibido por @Input y un texto
// "actualizado hace X" que se refresca con un reloj cada segundo.
@Component({
  selector: 'app-weather-card',
  standalone: true,
  imports: [
    RouterLink,
    LucideAngularModule,
    TranslateModule,
    TemperaturePipe,
    WeatherLucidePipe,
    RelativeTimePipe,
  ],
  templateUrl: './weather-card.component.html',
  styleUrl: './weather-card.component.scss',
})
export class WeatherCardComponent {
  @Input({ required: true }) weather!: Weather;

  private readonly destroyRef = inject(DestroyRef);

  /** Idioma de UI: se pasa al pipe relativeTime para que se recalcule al cambiar. */
  readonly uiLang = inject(SettingsService).uiLang;

  /** Reloj reactivo: se actualiza cada segundo para refrescar "hace Xs". */
  readonly now = signal(Date.now());

  constructor() {
    interval(1000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.now.set(Date.now()));
  }
}
