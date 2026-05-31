import { Component, inject } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { LucideAngularModule } from 'lucide-angular';
import { TranslateModule } from '@ngx-translate/core';
import { filter, switchMap, timer } from 'rxjs';
import { NotificationService } from '../../../core/services/notification.service';

const AUTO_DISMISS_MS = 4000;

// Aviso flotante. Muestra la notificación activa del NotificationService y la
// oculta sola tras unos segundos.
@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [LucideAngularModule, TranslateModule],
  templateUrl: './toast.component.html',
  styleUrl: './toast.component.scss',
})
export class ToastComponent {
  private readonly notifications = inject(NotificationService);
  readonly current = this.notifications.current;

  constructor() {
    // Cada aviso nuevo reinicia el temporizador de cierre. switchMap descarta
    // el timer anterior, así no quedan cierres pendientes solapados.
    toObservable(this.current)
      .pipe(
        filter((notification) => notification !== null),
        switchMap(() => timer(AUTO_DISMISS_MS)),
        takeUntilDestroyed()
      )
      .subscribe(() => this.notifications.clear());
  }

  close(): void {
    this.notifications.clear();
  }
}
