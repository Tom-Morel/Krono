export interface HourlyForecast {
  time: string; // ex: "2026-12-08T20:00"
  hourLabel: string; // ex: "20:00" ou "Maint."
  temp: number;
  precipProb: number;
  weatherCode: number;
  icon: string;
  label: string;
  isNow?: boolean;
}

export interface DailyForecast {
  date: string; // ex: "2026-12-08"
  dayLabel: string; // ex: "Aujourd'hui", "Mercredi"...
  dateLabel: string; // ex: "8 déc."
  tempMax: number;
  tempMin: number;
  precipProb: number;
  weatherCode: number;
  icon: string;
  label: string;
}

export interface WeatherDashboardData {
  city: string;
  currentTemp: number;
  currentIcon: string;
  currentLabel: string;
  hourly: HourlyForecast[];
  days: DailyForecast[];
}

export interface OpenMeteoGeocodingResponse {
  results?: Array<{
    name: string;
    latitude: number;
    longitude: number;
    country: string;
  }>;
}

export interface OpenMeteoForecastResponse {
  current?: {
    temperature_2m: number;
    weather_code: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    precipitation_probability: number[];
    weather_code: number[];
  };
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: number[];
    weather_code: number[];
  };
}
