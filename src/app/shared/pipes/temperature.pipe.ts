import { Pipe, PipeTransform } from '@angular/core';

// Formatea una temperatura: redondea, añade la unidad y permite convertir a
// Fahrenheit.
@Pipe({ name: 'temperature', standalone: true })
export class TemperaturePipe implements PipeTransform {
  transform(
    celsius: number | null | undefined,
    unit: 'C' | 'F' = 'C',
    withUnit = true
  ): string {
    if (celsius === null || celsius === undefined || isNaN(celsius)) {
      return '—';
    }
    const value = unit === 'F' ? celsius * 1.8 + 32 : celsius;
    const rounded = Math.round(value);
    return withUnit ? `${rounded}°${unit}` : `${rounded}°`;
  }
}
