import { Injectable } from '@angular/core';
import { GpsPoint, SavedTrip } from '../models/gps-trip';
import { haversineKm } from '../utils/haversine';

const STORAGE_TRIPS_KEY = 'gps_distance_trips_v1';

@Injectable({ providedIn: 'root' })
export class GpsDistanceService {
  isRunning = false;
  elapsedSec = 0;
  points: GpsPoint[] = [];
  totalKm = 0;
  accuracyMeters: number | null = null;
  statusMessage = 'Prêt. Cliquez sur « Démarrer » pour lancer le suivi.';
  trips: SavedTrip[] = this.loadTrips();

  private watchId: number | null = null;
  private timerId: ReturnType<typeof setInterval> | null = null;
  private startTime: number | null = null;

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
    this.isRunning = true;
    this.statusMessage = 'Suivi lancé : recherche des points GPS...';

    this.startTime = Date.now();
    this.timerId = setInterval(() => {
      if (this.startTime !== null) {
        this.elapsedSec = Math.floor((Date.now() - this.startTime) / 1000);
      }
    }, 1000);

    this.watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        this.addPoint(latitude, longitude, accuracy, pos.timestamp);
        this.statusMessage = 'Suivi GPS actif (cliquez sur Arrêter pour finir).';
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

    if (this.points.length >= 2 && this.totalKm > 0) {
      this.trips.unshift({
        date: Date.now(),
        distanceKm: this.totalKm,
        pointsCount: this.points.length,
        durationSec: this.elapsedSec,
        points: [...this.points]
      });
      this.saveTrips();
      this.statusMessage = `Arrêté : trajet enregistré (${this.totalKm.toFixed(3)} km).`;
    } else {
      this.statusMessage = 'Arrêté (pas assez de points pour enregistrer un trajet).';
    }
  }

  resetCurrent(): void {
    this.clearHandles();
    this.isRunning = false;
    this.points = [];
    this.totalKm = 0;
    this.elapsedSec = 0;
    this.accuracyMeters = null;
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
    const rows = [['date', 'distance_km', 'points', 'duree_sec']];
    for (const t of this.trips) {
      rows.push([new Date(t.date).toISOString(), t.distanceKm.toFixed(4), String(t.pointsCount), String(t.durationSec)]);
    }
    const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'trajets-gps.csv';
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
      clearInterval(this.timerId);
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
}
