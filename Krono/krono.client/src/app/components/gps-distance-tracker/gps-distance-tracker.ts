import { Component, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GpsDistanceService } from '../../services/gps-distance';
import { SportType } from '../../models/gps-trip';

@Component({
  selector: 'app-gps-distance-tracker',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './gps-distance-tracker.html',
  styleUrl: './gps-distance-tracker.css'
})
export class GpsDistanceTrackerComponent implements OnDestroy {
  readonly gps = inject(GpsDistanceService);

  get dateValue(): string {
    const d = new Date(this.gps.startedAt);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  get timeValue(): string {
    const d = new Date(this.gps.startedAt);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  onSportChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value as SportType;
    this.gps.setSport(val);
  }

  onWeightChange(event: Event): void {
    const val = parseFloat((event.target as HTMLInputElement).value);
    this.gps.setWeightKg(val);
  }

  formatDuration(sec: number): string {
    const h = Math.floor(sec / 3600);
    const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return h > 0 ? `${h}:${m}:${s}` : `${m}:${s}`;
  }

  ngOnDestroy(): void {
    if (this.gps.isRunning) {
      this.gps.stopTracking();
    }
  }
}
