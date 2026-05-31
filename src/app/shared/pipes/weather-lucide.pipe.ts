import { Pipe, PipeTransform } from '@angular/core';

// Mapea el código de condición de OpenWeather al nombre de un ícono de Lucide.
// Rangos: 2xx tormenta, 3xx llovizna, 5xx lluvia, 6xx nieve, 7xx atmósfera,
// 800 despejado, 80x nubes.
@Pipe({ name: 'weatherLucide', standalone: true })
export class WeatherLucidePipe implements PipeTransform {
  transform(conditionId: number | null | undefined): string {
    if (conditionId == null) return 'cloud';

    if (conditionId >= 200 && conditionId < 300) return 'cloud-lightning'; // tormenta
    if (conditionId >= 300 && conditionId < 400) return 'cloud-drizzle'; // llovizna
    if (conditionId >= 500 && conditionId < 600) return 'cloud-rain'; // lluvia
    if (conditionId >= 600 && conditionId < 700) return 'cloud-snow'; // nieve
    if (conditionId >= 700 && conditionId < 800) return 'cloud-fog'; // niebla/atmósfera
    if (conditionId === 800) return 'sun'; // despejado
    if (conditionId === 801) return 'sun-medium'; // pocas nubes
    if (conditionId > 801 && conditionId < 805) return 'cloudy'; // nublado

    return 'cloud';
  }
}
