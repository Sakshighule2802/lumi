import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';

export type EmptyIllustration = 'garden' | 'savings' | 'growth' | 'sparkle';

@Component({
  selector: 'lumi-empty-state',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="empty-box" role="status">
      <div class="art-wrap" aria-hidden="true">
        <svg viewBox="0 0 120 96" class="spot-svg">
          <defs>
            <radialGradient id="glowOrb" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#eceeff" />
              <stop offset="100%" stop-color="#d8ecff" stop-opacity="0.35" />
            </radialGradient>
            <linearGradient id="potGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#ffd8cb" />
              <stop offset="100%" stop-color="#f5b5a2" />
            </linearGradient>
          </defs>
          <ellipse cx="60" cy="52" rx="46" ry="36" fill="url(#glowOrb)" />
          <ellipse cx="60" cy="79" rx="26" ry="5" fill="rgba(104,110,245,0.14)" />
          <path d="M44 56 L76 56 L71 77 Q60 80 49 77 Z" fill="url(#potGrad)" />
          <rect x="41" y="51" width="38" height="7" rx="3.5" fill="#ffe5dc" />
          <path d="M60 51 Q60 36 60 30" stroke="#18967d" stroke-width="3.2" stroke-linecap="round" fill="none" />
          <path d="M60 40 Q46 36 47 26 Q58 26 60 40 Z" fill="#68d8be" />
          <path d="M60 35 Q74 30 73 20 Q62 21 60 35 Z" fill="#9ef0dc" />
          <circle cx="32" cy="28" r="3" fill="#fff1a8" />
          <circle cx="88" cy="24" r="3.5" fill="#a2d2ff" />
          <circle cx="91" cy="44" r="2.2" fill="#b8f2e6" />
        </svg>
      </div>
      <h3>{{ title }}</h3>
      <p>{{ description }}</p>
      @if (actionLabel && actionRoute) {
        <a [routerLink]="actionRoute" class="lumi-btn lumi-btn-primary">{{ actionLabel }}</a>
      }
    </div>
  `,
  styles: [`
    .empty-box {
      text-align: center;
      padding: 2.1rem 1.35rem;
      background: linear-gradient(165deg, rgba(246, 247, 255, 0.8), rgba(240, 248, 255, 0.65));
      border: 1.5px dashed rgba(104, 110, 245, 0.28);
      border-radius: var(--lumi-radius-lg);
    }
    .art-wrap { display: flex; justify-content: center; margin-bottom: 0.65rem; }
    .spot-svg { width: 112px; height: 90px; }
    h3 { margin: 0 0 0.4rem; font-size: 1.12rem; }
    p { margin: 0 auto 1.15rem; max-width: 38ch; color: var(--lumi-text-secondary); font-size: 0.92rem; line-height: 1.55; }
  `]
})
export class LumiEmptyStateComponent {
  @Input({ required: true }) title!: string;
  @Input({ required: true }) description!: string;
  @Input() icon = '';
  @Input() illustration: EmptyIllustration = 'garden';
  @Input() actionLabel?: string;
  @Input() actionRoute?: string;
}