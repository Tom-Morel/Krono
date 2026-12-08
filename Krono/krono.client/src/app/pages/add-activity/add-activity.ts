import { Component } from '@angular/core';
import { GpsDistanceTrackerComponent } from '../../components/gps-distance-tracker/gps-distance-tracker';

@Component({
  selector: 'app-add-activite',
  standalone: true,
  imports: [GpsDistanceTrackerComponent],
  templateUrl: './add-activity.html',
  styleUrl: './add-activity.css'
})
export class AddActivity {}
