import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { WeatherService } from '../../services/weather';
import { WeatherDashboardData } from '../../models/weather';

@Component({
  selector: 'app-weather',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './weather.html',
  styleUrl: './weather.css'
})
export class WeatherComponent implements OnInit {
  private readonly weatherService = inject(WeatherService);

  daysExpanded = signal(false);

  toggleDays(): void {
    this.daysExpanded.update((expanded) => !expanded);
  }

  cityQuery = 'Rouen';
  data = signal<WeatherDashboardData | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);

  private readonly bounds = computed(() => {
    const list = this.data()?.days ?? [];
    if (!list.length) return { min: 0, max: 20 };
    const min = Math.min(...list.map((d) => d.tempMin)) - 1;
    const max = Math.max(...list.map((d) => d.tempMax)) + 1;
    return { min, max: max === min ? min + 1 : max };
  });

  ngOnInit(): void {
    this.loadWeather();
  }

  loadWeather(): void {
    const trimmed = this.cityQuery.trim();
    if (!trimmed) return;

    this.loading.set(true);
    this.error.set(null);

    this.weatherService.getWeatherDashboard(trimmed).subscribe({
      next: (res) => {
        this.data.set(res);
        this.loading.set(false);
      },
      error: (err: Error) => {
        this.error.set(err.message || 'Impossible de récupérer la météo.');
        this.loading.set(false);
      }
    });
  }

  barOffset(min: number): number {
    const { min: sMin, max: sMax } = this.bounds();
    return Math.max(0, ((min - sMin) / (sMax - sMin)) * 100);
  }

  barWidth(min: number, max: number): number {
    const { min: sMin, max: sMax } = this.bounds();
    return Math.max(12, ((max - min) / (sMax - sMin)) * 100);
  }
}
