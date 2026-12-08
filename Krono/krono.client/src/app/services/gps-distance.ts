import { Injectable } from '@angular/core';
import { GpsPoint, SavedTrip, SportPreset, SportType } from '../models/gps-trip';
import { haversineKm } from '../utils/haversine';

const STORAGE_TRIPS_KEY = 'gps_distance_trips_v2';
const STORAGE_WEIGHT_KEY = 'gps_user_weight_kg';

export const SPORT_PRESETS: SportPreset[] = [
  { id: 'marche', label: 'Marche', met: 3.5 },
  { id: 'course', label: 'Course', met: 8.3 },
  { id: 'velo', label: 'Vélo', met: 6.8 },
  { id: 'natation', label: 'Natation', met: 7.0 },
  { id: 'autre', label: 'Autre', met: 4.5 }
];

@Injectable({ providedIn: 'root' })
export class GpsDistanceService {
  readonly sports = SPORT_PRESETS;

  selectedSport: SportType = 'course';
  weightKg: number = this.loadWeight();
  startedAt: number = Date.now();
  isRunning = false;
  elapsedSec = 0;
  points: GpsPoint[] = [];
  totalKm = 0;
  accuracyMeters: number | null = null;
  statusMessage = 'Prêt. Choisissez un sport et cliquez sur « Démarrer ».';
  trips: SavedTrip[] = this.loadTrips();

  private watchId: number | null = null;
  private timerId: ReturnType<typeof setInterval> | null = null;
  private startTime: number | null = null;

  get currentSportPreset(): SportPreset {
    return this.sports.find((s) => s.id === this.selectedSport) ?? this.sports[0];
  }

  get effectiveMet(): number {
    const base = this.currentSportPreset.met;
    const hours = this.elapsedSec / 3600;
    if (hours <= 0 || this.totalKm <= 0) {
      return base;
    }
    const speedKmh = this.totalKm / hours;

    if (this.selectedSport === 'marche') {
      return speedKmh >= 5.5 ? 4.3 : speedKmh >= 4.0 ? 3.5 : 2.8;
    }
    if (this.selectedSport === 'course') {
      return speedKmh >= 12 ? 11.5 : speedKmh >= 9.5 ? 9.8 : 8.3;
    }
    if (this.selectedSport === 'velo') {
      return speedKmh >= 22 ? 10.0 : speedKmh >= 16 ? 8.0 : 5.8;
    }
    return base;
  }

  get caloriesKcal(): number {
    const hours = this.elapsedSec / 3600;
    if (hours <= 0 || this.weightKg <= 0) {
      return 0;
    }
    return this.effectiveMet * this.weightKg * hours;
  }

  setSport(sport: SportType): void {
    this.selectedSport = sport;
  }

  setWeightKg(weight: number): void {
    if (!Number.isNaN(weight) && weight > 20 && weight < 350) {
      this.weightKg = weight;
      localStorage.setItem(STORAGE_WEIGHT_KEY, String(weight));
    }
  }

  toggleTracking(): void {
    if (this.isRunning) {
      this.stopTracking();
    } else {
      this.startTracking();
    }
  }

  startTracking(): void {
    if (!('geolocation' in navigator)) {
      this.statusMessage = "La géolocalisation n'est pas disponible sur cet appareil.";
      return;
    }

    this.points = [];
    this.totalKm = 0;
    this.elapsedSec = 0;
    this.accuracyMeters = null;
    this.startedAt = Date.now();
    this.isRunning = true;
    this.statusMessage = `Suivi ${this.currentSportPreset.label.toLowerCase()} lancé...`;

    this.startTime = this.startedAt;
    this.timerId = setInterval(() => {
      if (this.startTime !== null) {
        this.elapsedSec = Math.floor((Date.now() - this.startTime) / 1000);
      }
    }, 1000);

    this.watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        this.addPoint(latitude, longitude, accuracy, pos.timestamp);
        this.statusMessage = `Suivi ${this.currentSportPreset.label.toLowerCase()} actif.`;
      },
      (err) => {
        this.statusMessage = `Erreur GPS : ${err.message}`;
      },
      {
        enableHighAccuracy: true,
        maximumAge: 1000,
        timeout: 15000
      }
    );
  }

  stopTracking(): void {
    this.clearHandles();
    this.isRunning = false;
    const endedAt = this.startedAt + this.elapsedSec * 1000;

    if ((this.points.length >= 2 && this.totalKm > 0) || this.elapsedSec > 0) {
      const preset = this.currentSportPreset;
      this.trips.unshift({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        sport: preset.id,
        sportLabel: preset.label,
        startedAt: this.startedAt,
        endedAt,
        distanceKm: this.totalKm,
        pointsCount: this.points.length,
        durationSec: this.elapsedSec,
        caloriesKcal: Math.round(this.caloriesKcal),
        weightKg: this.weightKg,
        points: [...this.points]
      });
      this.saveTrips();
      this.statusMessage = `Arrêté : ${preset.label} enregistré (${this.totalKm.toFixed(3)} km, ~${Math.round(this.caloriesKcal)} kcal).`;
    } else {
      this.statusMessage = 'Arrêté (aucune donnée enregistrée).';
    }
  }

  resetCurrent(): void {
    this.clearHandles();
    this.isRunning = false;
    this.points = [];
    this.totalKm = 0;
    this.elapsedSec = 0;
    this.accuracyMeters = null;
    this.startedAt = Date.now();
    this.statusMessage = 'Compteur réinitialisé.';
  }

  deleteTrip(index: number): void {
    this.trips.splice(index, 1);
    this.saveTrips();
  }

  exportCsv(): void {
    if (this.trips.length === 0) {
      this.statusMessage = 'Aucun trajet à exporter.';
      return;
    }
    const rows = [['date_debut', 'sport', 'distance_km', 'duree_sec', 'calories_kcal', 'poids_kg', 'points']];
    for (const t of this.trips) {
      rows.push([
        new Date(t.startedAt).toISOString(),
        t.sportLabel,
        t.distanceKm.toFixed(4),
        String(t.durationSec),
        String(t.caloriesKcal),
        String(t.weightKg),
        String(t.pointsCount)
      ]);
    }
    const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'activites-gps.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  private addPoint(lat: number, lon: number, accuracy: number | null, timestamp: number): void {
    if (accuracy !== null) {
      this.accuracyMeters = Math.round(accuracy);
      if (accuracy > 35) {
        this.statusMessage = `Point ignoré : précision insuffisante (±${Math.round(accuracy)} m).`;
        return;
      }
    }

    if (this.points.length > 0) {
      const prev = this.points[this.points.length - 1];
      const deltaKm = haversineKm(prev.lat, prev.lon, lat, lon);
      if (deltaKm < 0.003) {
        return;
      }
      this.totalKm += deltaKm;
    }

    this.points.push({
      lat,
      lon,
      accuracy: accuracy !== null ? Math.round(accuracy) : null,
      timestamp
    });
  }

  private clearHandles(): void {
    if (this.watchId !== null) {
      navigator.geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }
    if (this.timerId !== null) {
      clearInterval(timerIdToNumber(this.timerId));
      this.timerId = null;
    }
  }

  private loadTrips(): SavedTrip[] {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_TRIPS_KEY) || '[]');
    } catch {
      return [];
    }
  }

  private saveTrips(): void {
    localStorage.setItem(STORAGE_TRIPS_KEY, JSON.stringify(this.trips));
  }

  private loadWeight(): number {
    const raw = parseFloat(localStorage.getItem(STORAGE_WEIGHT_KEY) || '70');
    return Number.isNaN(raw) || raw <= 20 ? 70 : raw;
  }
}

function timerIdToNumber(id: ReturnType<typeof setInterval>): ReturnType<typeof setInterval> {
  clearInterval(id);
  return id;
}
