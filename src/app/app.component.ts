import { Component, effect, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { HeaderComponent } from './shared/components/header/header.component';
import { ToastComponent } from './shared/components/toast/toast.component';
import { SettingsService } from './core/services/settings.service';

// Componente raíz. Aloja el header fijo y el router-outlet, y mantiene el
// idioma de la UI sincronizado con el idioma elegido.
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, ToastComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  private readonly settings = inject(SettingsService);
  private readonly translate = inject(TranslateService);

  constructor() {
    this.translate.setDefaultLang('en');
    effect(() => this.translate.use(this.settings.uiLang()));
  }
}
