import { Component, Input } from '@angular/core';
import { PortfolioData } from '../../data/portfolio.models';

@Component({
  selector: 'app-services',
  standalone: true,
  templateUrl: './services.component.html',
  styleUrl: './services.component.scss',
})
export class ServicesComponent {
  @Input() portfolio!: PortfolioData;
}
