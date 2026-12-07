import { Component, Input } from '@angular/core';
import { PortfolioData } from '../../data/portfolio.models';

@Component({
  selector: 'app-process',
  standalone: true,
  templateUrl: './process.component.html',
  styleUrl: './process.component.scss',
})
export class ProcessComponent {
  @Input() portfolio!: PortfolioData;
}
