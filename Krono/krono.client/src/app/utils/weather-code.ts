export function getWeatherInfo(code: number): { icon: string; label: string } {
  if (code === 0) return { icon: '☀️', label: 'Ciel dégagé' };
  if (code === 1 || code === 2) return { icon: '⛅', label: 'Éclaircies' };
  if (code === 3) return { icon: '☁️', label: 'Couvert' };
  if (code === 45 || code === 48) return { icon: '🌫️', label: 'Brouillard' };
  if (code >= 51 && code <= 57) return { icon: '🌦️', label: 'Bruine' };
  if (code >= 61 && code <= 67) return { icon: '🌧️', label: 'Pluie' };
  if (code >= 71 && code <= 77) return { icon: '❄️', label: 'Neige' };
  if (code >= 80 && code <= 82) return { icon: '🌧️', label: 'Averses' };
  if (code >= 85 && code <= 86) return { icon: '🌨️', label: 'Averses de neige' };
  if (code >= 95) return { icon: '⛈️', label: 'Orage' };
  return { icon: '🌡️', label: 'Variable' };
}
