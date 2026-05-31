import { Pipe, PipeTransform } from '@angular/core';

// Formatea un timestamp UNIX a la hora local de la ciudad, usando su desfase
// horario en segundos. El offset se suma al UTC y el formateo se hace en UTC
// para no reaplicar la zona del navegador.
@Pipe({ name: 'cityTime', standalone: true })
export class CityTimePipe implements PipeTransform {
  transform(unixSeconds: number | null | undefined, timezoneOffsetSeconds = 0): string {
    if (unixSeconds === null || unixSeconds === undefined || isNaN(unixSeconds)) {
      return '—';
    }
    const shifted = new Date((unixSeconds + timezoneOffsetSeconds) * 1000);
    const hh = shifted.getUTCHours().toString().padStart(2, '0');
    const mm = shifted.getUTCMinutes().toString().padStart(2, '0');
    return `${hh}:${mm}`;
  }
}
