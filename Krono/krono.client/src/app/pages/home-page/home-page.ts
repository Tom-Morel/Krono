import { Component } from '@angular/core';
import { WeatherComponent } from '../../components/weather/weather';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [WeatherComponent],
  styleUrl: './home-page.css',
  templateUrl: './home-page.html',
})
export class HomePage {}
