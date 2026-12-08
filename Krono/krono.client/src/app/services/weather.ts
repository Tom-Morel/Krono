import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable, switchMap, throwError } from 'rxjs';
import {
  DailyForecast,
  HourlyForecast,
  OpenMeteoForecastResponse,
  OpenMeteoGeocodingResponse,
  WeatherDashboardData
} from '../models/weather';
import { getWeatherInfo } from '../utils/weather-code';

@Injectable({ providedIn: 'root' })
export class WeatherService {
  private readonly http = inject(HttpClient);
  private readonly geoUrl = 'https://geocoding-api.open-meteo.com/v1/search';
  private readonly forecastUrl = 'https://api.open-meteo.com/v1/forecast';

  getWeatherDashboard(city: string): Observable<WeatherDashboardData> {
    const geoParams = new HttpParams()
      .set('name', city.trim())
      .set('count', '1')
      .set('language', 'fr');

    return this.http.get<OpenMeteoGeocodingResponse>(this.geoUrl, { params: geoParams }).pipe(
      switchMap((geo) => {
        const location = geo.results?.[0];
        if (!location) {
          return throwError(() => new Error(`Ville "${city.trim()}" introuvable.`));
        }

        const weatherParams = new HttpParams()
          .set('latitude', location.latitude)
          .set('longitude', location.longitude)
          .set('current', 'temperature_2m,weather_code')
          .set('hourly', 'temperature_2m,precipitation_probability,weather_code')
          .set(
            'daily',
            'temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code'
          )
          .set('forecast_days', '7')
          .set('timezone', 'auto');

        return this.http
          .get<OpenMeteoForecastResponse>(this.forecastUrl, { params: weatherParams })
          .pipe(
            map((res) => this.mapToDashboard(`${location.name}, ${location.country}`, res))
          );
      })
    );
  }

  private mapToDashboard(cityLabel: string, res: OpenMeteoForecastResponse): WeatherDashboardData {
    // 1. Prévisions horaires à partir de l'heure courante (prochaines 24h)
    const now = new Date();
    const currentHourPrefix = this.formatLocalHourPrefix(now); // ex: "2026-12-08T19"

    const allHours: HourlyForecast[] = res.hourly.time.map((isoTime, i) => {
      const code = res.hourly.weather_code[i];
      const info = getWeatherInfo(code);
      const hourPart = isoTime.slice(11, 16); // "HH:mm"
      return {
        time: isoTime,
        hourLabel: hourPart,
        temp: Math.round(res.hourly.temperature_2m[i]),
        precipProb: res.hourly.precipitation_probability[i] ?? 0,
        weatherCode: code,
        icon: info.icon,
        label: info.label
      };
    });

    const startIndex = Math.max(
      0,
      allHours.findIndex((h) => h.time.startsWith(currentHourPrefix))
    );
    const hourly = allHours.slice(startIndex, startIndex + 24).map((h, idx) => ({
      ...h,
      isNow: idx === 0,
      hourLabel: idx === 0 ? 'Maint.' : h.hourLabel
    }));

    // 2. Prévisions journalières sur 7 jours
    const days: DailyForecast[] = res.daily.time.map((dateStr, i) => {
      const code = res.daily.weather_code[i];
      const info = getWeatherInfo(code);
      const [y, m, d] = dateStr.split('-').map(Number);
      const dateObj = new Date(y, m - 1, d);

      const dayLabel =
        i === 0
          ? "Aujourd'hui"
          : dateObj.toLocaleDateString('fr-FR', { weekday: 'long' });

      const capitalizedDay = dayLabel.charAt(0).toUpperCase() + dayLabel.slice(1);
      const dateLabel = dateObj.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short'
      });

      return {
        date: dateStr,
        dayLabel: capitalizedDay,
        dateLabel,
        tempMax: Math.round(res.daily.temperature_2m_max[i]),
        tempMin: Math.round(res.daily.temperature_2m_min[i]),
        precipProb: res.daily.precipitation_probability_max[i] ?? 0,
        weatherCode: code,
        icon: info.icon,
        label: info.label
      };
    });

    const currentCode = res.current?.weather_code ?? days[0]?.weatherCode ?? 0;
    const currentInfo = getWeatherInfo(currentCode);
    const currentTemp = Math.round(
      res.current?.temperature_2m ?? hourly[0]?.temp ?? days[0]?.tempMax ?? 0
    );

    return {
      city: cityLabel,
      currentTemp,
      currentIcon: currentInfo.icon,
      currentLabel: currentInfo.label,
      hourly,
      days
    };
  }

  private formatLocalHourPrefix(date: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}`;
  }
}
