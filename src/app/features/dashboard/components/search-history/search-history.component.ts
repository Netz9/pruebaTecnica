import { Component, ElementRef, HostListener, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { TranslateModule } from '@ngx-translate/core';
import { WeatherService } from '../../../../core/services/weather.service';
import { TemperaturePipe } from '../../../../shared/pipes/temperature.pipe';
import { WeatherLucidePipe } from '../../../../shared/pipes/weather-lucide.pipe';

// Historial de búsquedas mostrado como menú desplegable en el header. Lee el
// historial del servicio y, al elegir una ciudad, navega al dashboard pasándola
// como estado de navegación. Se cierra al hacer clic fuera o con Escape.
@Component({
  selector: 'app-search-history',
  standalone: true,
  imports: [LucideAngularModule, TranslateModule, TemperaturePipe, WeatherLucidePipe],
  templateUrl: './search-history.component.html',
  styleUrl: './search-history.component.scss',
})
export class SearchHistoryComponent {
  private readonly weather = inject(WeatherService);
  private readonly router = inject(Router);
  private readonly host = inject(ElementRef<HTMLElement>);

  readonly items = this.weather.history;
  readonly open = signal(false);

  toggle(): void {
    this.open.update((v) => !v);
  }

  close(): void {
    this.open.set(false);
  }

  @HostListener('document:click', ['$event.target'])
  onDocumentClick(target: EventTarget | null): void {
    if (this.open() && !this.host.nativeElement.contains(target as Node)) {
      this.close();
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.close();
  }

  choose(city: string): void {
    this.close();
    const onDashboard = this.router.url === '/';
    if (onDashboard) {
      // Ya en el dashboard: la navegación a la misma ruta no remontaría el
      // componente, así que se pide la búsqueda por el canal del servicio.
      this.weather.requestSearch(city);
    } else {
      // Desde otra vista: la ciudad viaja como estado de navegación y el
      // dashboard la lee al iniciar.
      this.router.navigate(['/'], { state: { searchCity: city } });
    }
  }
}
