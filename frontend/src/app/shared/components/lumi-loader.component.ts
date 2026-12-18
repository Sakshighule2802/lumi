import { Component, Input } from '@angular/core';

@Component({
  selector: 'lumi-loader',
  standalone: true,
  template: `
    <div class="loader-wrap" role="status" aria-live="polite">
      <span class="spinner" aria-hidden="true"></span>
      <span>{{ label }}</span>
    </div>
  `,
  styles: [`
    .loader-wrap {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
      padding: 1.75rem;
      color: var(--lumi-text-secondary);
      font-weight: 500;
    }
    .spinner {
      width: 1.35rem;
      height: 1.35rem;
      border: 3px solid rgba(108, 114, 247, 0.25);
      border-top-color: var(--lumi-periwinkle);
      border-radius: 50%;
      animation: spin 0.75s linear infinite;
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `]
})
export class LumiLoaderComponent {
  @Input() label = 'Loading your universe...';
}