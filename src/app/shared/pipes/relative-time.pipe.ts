import { Pipe, PipeTransform, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

// Formatea un timestamp como tiempo relativo y traducido. Recibe `now` para
// recalcular cada segundo y `lang` para actualizarse al cambiar de idioma sin
// tener que ser un pipe impuro.
@Pipe({ name: 'relativeTime', standalone: true })
export class RelativeTimePipe implements PipeTransform {
  private readonly translate = inject(TranslateService);

  transform(timestampMs: number | null | undefined, nowMs: number, _lang?: string): string {
    if (timestampMs === null || timestampMs === undefined) return '—';

    const diffSec = Math.max(0, Math.round((nowMs - timestampMs) / 1000));

    if (diffSec < 5) return this.translate.instant('time.justNow');
    if (diffSec < 60) return this.translate.instant('time.seconds', { value: diffSec });

    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return this.translate.instant('time.minutes', { value: diffMin });

    const diffHour = Math.floor(diffMin / 60);
    return this.translate.instant('time.hours', { value: diffHour });
  }
}
