import { Component, Input, computed } from '@angular/core';

@Component({
  selector: 'lumi-progress-ring',
  standalone: true,
  template: `
    <div
      class="ring-wrap"
      role="progressbar"
      [attr.aria-label]="ariaLabel"
      [attr.aria-valuenow]="clampedPercent"
      aria-valuemin="0"
      aria-valuemax="100"
      [style.width.px]="size"
      [style.height.px]="size">
      <svg [attr.viewBox]="'0 0 ' + size + ' ' + size" class="ring-svg">
        <circle
          class="track"
          [attr.cx]="center"
          [attr.cy]="center"
          [attr.r]="radius"
          [attr.stroke-width]="strokeWidth" />
        <circle
          class="fill"
          [attr.cx]="center"
          [attr.cy]="center"
          [attr.r]="radius"
          [attr.stroke-width]="strokeWidth"
          [attr.stroke]="accentColor"
          [attr.stroke-dasharray]="circumference"
          [attr.stroke-dashoffset]="dashOffset" />
      </svg>
      <div class="center-label">
        <strong>{{ centerText || (clampedPercent + '%') }}</strong>
        @if (subLabel) { <small>{{ subLabel }}</small> }
      </div>
    </div>
  `,
  styles: [`
    .ring-wrap { position: relative; display: inline-flex; align-items: center; justify-content: center; }
    .ring-svg { width: 100%; height: 100%; transform: rotate(-90deg); }
    circle { fill: none; }
    .track { stroke: rgba(104, 110, 245, 0.14); }
    .fill { stroke-linecap: round; transition: stroke-dashoffset 0.45s cubic-bezier(0.22, 1, 0.36, 1); }
    .center-label { position: absolute; text-align: center; line-height: 1.15; }
    .center-label strong { display: block; font-family: var(--lumi-font-display); font-size: 0.95rem; }
    .center-label small { display: block; font-size: 0.68rem; color: var(--lumi-text-secondary); margin-top: 0.1rem; }
  `]
})
export class LumiProgressRingComponent {
  @Input() percent = 0;
  @Input() size = 84;
  @Input() strokeWidth = 8;
  @Input() accentColor = 'var(--lumi-periwinkle)';
  @Input() centerText?: string;
  @Input() subLabel?: string;
  @Input() ariaLabel = 'Progress';

  get clampedPercent(): number {
    return Math.max(0, Math.min(100, Math.round(this.percent)));
  }
  get center(): number { return this.size / 2; }
  get radius(): number { return (this.size - this.strokeWidth) / 2; }
  get circumference(): number { return 2 * Math.PI * this.radius; }
  get dashOffset(): number { return this.circumference * (1 - this.clampedPercent / 100); }
}