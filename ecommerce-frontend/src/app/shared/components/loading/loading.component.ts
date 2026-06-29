import { Component, Input } from '@angular/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-loading',
  standalone: true,
  imports: [MatProgressSpinnerModule],
  template: `
    <div class="loading-container" [style.min-height]="minHeight">
      <mat-spinner [diameter]="diameter" />
    </div>
  `,
  styles: [`
    .loading-container { display: flex; align-items: center; justify-content: center; width: 100%; }
  `]
})
export class LoadingComponent {
  @Input() diameter = 48;
  @Input() minHeight = '200px';
}
