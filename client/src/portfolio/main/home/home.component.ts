import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PortfolioData } from '../../data/portfolio.models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  @Input() portfolio!: PortfolioData;

  get firstName(): string {
    return this.portfolio?.personal.name.split(' ')[0] ?? '';
  }

  get roleParts(): string[] {
    return this.portfolio?.personal.role.split(' ') ?? [];
  }

  get rolePrimary(): string {
    const parts = this.roleParts;
    return parts.slice(0, -1).join(' ') || parts[0] || '';
  }

  get roleSecondary(): string {
    const parts = this.roleParts;
    return parts.length > 1 ? parts.at(-1) ?? '' : '';
  }

  /** External booking page when configured, otherwise the on-page contact form. */
  get bookingHref(): string {
    return this.portfolio?.freelance.bookingUrl || '#contact';
  }
}
