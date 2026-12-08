export interface GpsPoint {
  lat: number;
  lon: number;
  accuracy: number | null;
  timestamp: number;
}

export interface SavedTrip {
  date: number;
  distanceKm: number;
  pointsCount: number;
  durationSec: number;
  points: GpsPoint[];
}
