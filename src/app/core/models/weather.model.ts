// Modelos del clima. OpenWeatherResponse es la respuesta cruda de la API y
// Weather es el modelo normalizado que usa la app. Los campos opcionales de
// precipitación, presión a nivel del mar o ráfaga solo llegan según el clima
// o la ubicación.

// Respuesta cruda del endpoint Current Weather Data de OpenWeatherMap.
export interface OpenWeatherResponse {
  coord: { lon: number; lat: number };
  weather: Array<{
    id: number;
    main: string;
    description: string;
    icon: string;
  }>;
  base: string;
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    pressure: number;
    humidity: number;
    sea_level?: number;
    grnd_level?: number;
  };
  visibility: number;
  wind: { speed: number; deg: number; gust?: number };
  rain?: { '1h'?: number; '3h'?: number };
  snow?: { '1h'?: number; '3h'?: number };
  clouds: { all: number };
  dt: number;
  sys: {
    type?: number;
    id?: number;
    country: string;
    sunrise: number;
    sunset: number;
  };
  timezone: number;
  id: number;
  name: string;
  cod: number;
}

// Modelo normalizado que consume la UI.
export interface Weather {
  // Identificador estable derivado del id de ciudad de OpenWeather.
  id: string;
  cityId: number;
  city: string;
  country: string;

  // Ubicación
  lat: number;
  lon: number;

  // Condición
  conditionId: number;
  condition: string;
  description: string;
  // Código de ícono de OpenWeather.
  iconCode: string;

  // Temperaturas en grados Celsius.
  temp: number;
  feelsLike: number;
  tempMin: number;
  tempMax: number;

  // Atmósfera
  humidity: number;
  pressure: number;
  seaLevel: number | null;
  groundLevel: number | null;
  visibility: number;
  cloudiness: number;

  // Viento
  windSpeed: number;
  windDeg: number;
  windGust: number | null;

  // Precipitación en milímetros de la última hora; null si no viene.
  rain1h: number | null;
  snow1h: number | null;

  // Tiempos en segundos UNIX, tal cual de la API.
  sunrise: number;
  sunset: number;
  // Desfase horario de la ciudad respecto a UTC, en segundos.
  timezone: number;
  // Momento de la medición que reporta la API, en segundos UNIX.
  measuredAt: number;

  // Timestamp local de la última actualización en la app, en milisegundos.
  updatedAt: number;
}
