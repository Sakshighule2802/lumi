import { Component, Input } from '@angular/core';

@Component({
  selector: 'lumi-garden-plant',
  standalone: true,
  template: `
    <div class="plant-badge" [attr.aria-label]="'Growth stage ' + stage + ' of 4'">
      <svg viewBox="0 0 64 64" class="plant-svg" aria-hidden="true">
        <ellipse cx="32" cy="56" rx="16" ry="3.5" fill="rgba(104,110,245,0.14)" />
        <path d="M22 41 L42 41 L39 55 Q32 57 25 55 Z" fill="#f7beac" />
        <rect x="20" y="38" width="24" height="5" rx="2.5" fill="#ffe1d6" />

        @if (stage === 1) {
          <ellipse cx="32" cy="36" rx="4.5" ry="3" fill="#c7956d" />
          <path d="M32 34 Q35 29 38 31" stroke="#22a388" stroke-width="2.2" fill="none" stroke-linecap="round" />
        }
        @if (stage >= 2) {
          <path d="M32 38 L32 23" stroke="#1b947b" stroke-width="2.6" stroke-linecap="round" />
          <path d="M32 31 Q22 28 23 21 Q30 21 32 31 Z" fill="#63d4bb" />
          <path d="M32 28 Q42 25 41 18 Q34 18 32 28 Z" fill="#8cebd6" />
        }
        @if (stage >= 3) {
          <path d="M32 23 L32 14" stroke="#1b947b" stroke-width="2.4" stroke-linecap="round" />
          <circle cx="32" cy="13" r="5.5" fill="#ffb8d1" />
        }
        @if (stage === 4) {
          <circle cx="32" cy="13" r="8" fill="none" stroke="#ffe57f" stroke-width="2" stroke-dasharray="3 2" />
          <circle cx="32" cy="13" r="3" fill="#fff1a8" />
          <circle cx="17" cy="16" r="2" fill="#ffe57f" />
          <circle cx="48" cy="19" r="2" fill="#a2d2ff" />
        }
      </svg>
    </div>
  `,
  styles: [`
    .plant-badge { display: inline-flex; align-items: center; justify-content: center; width: 54px; height: 54px; border-radius: 16px; background: rgba(238, 252, 248, 0.85); border: 1px solid rgba(27, 148, 123, 0.16); }
    .plant-svg { width: 46px; height: 46px; }
  `]
})
export class LumiGardenPlantComponent {
  @Input() percent = 0;

  get stage(): 1 | 2 | 3 | 4 {
    if (this.percent <= 0) return 1;
    if (this.percent < 40) return 2;
    if (this.percent < 85) return 3;
    return 4;
  }
}