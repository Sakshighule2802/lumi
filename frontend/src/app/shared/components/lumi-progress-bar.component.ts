import { Component, Input } from '@angular/core';

export type ProgressTone = 'periwinkle' | 'mint' | 'butter' | 'danger';

@Component({
  selector: 'lumi-progress-bar',
  standalone: true,
  template: `
    <div
      class="bar-track"
      role="progressbar"
      [attr.aria-label]="ariaLabel"
      [attr.aria-valuenow]="clamped"
      aria-valuemin="0"
      aria-valuemax="100">
      <div class="bar-fill" [class]="'bar-fill tone-' + resolvedTone" [style.width.%]="clamped"></div>
    </div>
  `,
  styles: [`
    .bar-track {
      width: 100%;
      height: 10px;
      border-radius: 999px;
      background: rgba(104, 110, 245, 0.12);
      overflow: hidden;
      box-shadow: inset 0 1px 2px rgba(28, 32, 56, 0.06);
    }
    .bar-fill {
      height: 100%;
      border-radius: 999px;
      transition: width 0.4s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .tone-periwinkle { background: linear-gradient(90deg, #686ef5, #96b8ff); }
    .tone-mint { background: linear-gradient(90deg, #21a68c, #7be6cf); }
    .tone-butter { background: linear-gradient(90deg, #e0a800, #ffe270); }
    .tone-danger { background: linear-gradient(90deg, #d64561, #ff8ba0); }
  `]
})
export class LumiProgressBarComponent {
  @Input() percent = 0;
  @Input() tone: ProgressTone = 'periwinkle';
  @Input() overspent = false;
  @Input() ariaLabel = 'Progress bar';

  get clamped(): number { return Math.max(0, Math.min(100, this.percent)); }
  get resolvedTone(): ProgressTone {
    if (this.overspent || this.percent > 100) return 'danger';
    return this.tone;
  }
}