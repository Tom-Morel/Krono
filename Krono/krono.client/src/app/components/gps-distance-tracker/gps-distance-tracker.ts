import { Component, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GpsDistanceService } from '../../services/gps-distance';

@Component({
  selector: 'app-gps-distance-tracker',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './gps-distance-tracker.html',
  styleUrl: './gps-distance-tracker.css'
})
export class GpsDistanceTrackerComponent implements OnDestroy {
  readonly gps = inject(GpsDistanceService);

  formatDuration(sec: number): string {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  ngOnDestroy(): void {
    if (this.gps.isRunning) {
      this.gps.stopTracking();
    }
  }
}
