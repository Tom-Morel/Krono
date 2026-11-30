import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class HeaderComponent {
  parametresOuverts = false;

  ouvrirParametres(): void {
    this.parametresOuverts = true;
  }

  fermerParametres(): void {
    this.parametresOuverts = false;
  }
}
