export type SportType = 'marche' | 'course' | 'velo' | 'natation' | 'autre';

export interface SportPreset {
  id: SportType;
  label: string;
  met: number; // Équivalent métabolique de base (estimations moyennes)
}

export interface GpsPoint {
  lat: number;
  lon: number;
  accuracy: number | null;
  timestamp: number;
}

export interface SavedTrip {
  id: string;
  sport: SportType;
  sportLabel: string;
  startedAt: number; // Date/heure de début (timestamp ms)
  endedAt: number;   // Date/heure de fin (timestamp ms)
  distanceKm: number;
  pointsCount: number;
  durationSec: number;
  caloriesKcal: number;
  weightKg: number;
  points: GpsPoint[];
}
