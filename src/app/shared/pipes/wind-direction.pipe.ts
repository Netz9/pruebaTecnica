import { Pipe, PipeTransform } from '@angular/core';

// Puntos cardinales en orden, empezando en el Norte.
const POINTS = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'] as const;

// Convierte los grados del viento al punto cardinal más cercano.
@Pipe({ name: 'windDirection', standalone: true })
export class WindDirectionPipe implements PipeTransform {
  transform(degrees: number | null | undefined): string {
    if (degrees === null || degrees === undefined || isNaN(degrees)) {
      return '—';
    }
    // Cada sector abarca 45°; el redondeo elige el más cercano.
    const index = Math.round((((degrees % 360) + 360) % 360) / 45) % 8;
    return POINTS[index];
  }
}
