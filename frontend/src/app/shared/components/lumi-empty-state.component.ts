import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'lumi-empty-state',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="empty-box" role="status">
      <div class="badge" aria-hidden="true">{{ icon }}</div>
      <h3>{{ title }}</h3>
      <p>{{ description }}</p>

      @if (actionLabel && actionRoute) {
        <a [routerLink]="actionRoute" class="lumi-btn lumi-btn-primary">
          {{ actionLabel }}
        </a>
      }
    </div>
  `,
  styles: [`
    .empty-box {
      text-align: center;
      padding: 2rem 1.25rem;
      background: rgba(255, 255, 255, 0.55);
      border: 1.5px dashed rgba(108, 114, 247, 0.3);
      border-radius: var(--lumi-radius-lg);
    }
    .badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 3rem;
      height: 3rem;
      border-radius: 50%;
      background: var(--lumi-butter);
      font-size: 1.35rem;
      margin-bottom: 0.75rem;
    }
    h3 {
      margin: 0 0 0.4rem;
      font-size: 1.1rem;
    }
    p {
      margin: 0 auto 1.1rem;
      max-width: 36ch;
      color: var(--lumi-text-secondary);
      font-size: 0.92rem;
    }
  `]
})
export class LumiEmptyStateComponent {
  @Input({ required: true }) title!: string;
  @Input({ required: true }) description!: string;
  @Input() icon = '✨';
  @Input() actionLabel?: string;
  @Input() actionRoute?: string;
}