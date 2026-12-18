import { Component, Input } from '@angular/core';

@Component({
  selector: 'lumi-loader',
  standalone: true,
  template: `
    <div class="loader-wrap" role="status" aria-live="polite">
      <div class="orb-ring" aria-hidden="true">
        <span class="petal p1"></span>
        <span class="petal p2"></span>
        <span class="petal p3"></span>
        <span class="core"></span>
      </div>
      <span class="loader-text">{{ label }}</span>
    </div>
  `,
  styles: [`
    .loader-wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 0.8rem;
      padding: 2rem 1rem;
      color: var(--lumi-text-secondary);
      font-weight: 600;
      font-size: 0.92rem;
    }
    .orb-ring { position: relative; width: 2.6rem; height: 2.6rem; animation: orbit 1.8s linear infinite; }
    .core {
      position: absolute; inset: 0.85rem; border-radius: 50%;
      background: linear-gradient(135deg, var(--lumi-periwinkle), var(--lumi-sky));
      box-shadow: 0 0 12px rgba(104, 110, 245, 0.35);
    }
    .petal { position: absolute; width: 0.58rem; height: 0.58rem; border-radius: 50%; }
    .p1 { top: 0; left: 50%; transform: translateX(-50%); background: var(--lumi-periwinkle); }
    .p2 { bottom: 0.2rem; left: 0.25rem; background: #4cd4b6; }
    .p3 { bottom: 0.2rem; right: 0.25rem; background: #ffd15c; }
    @keyframes orbit { to { transform: rotate(360deg); } }
  `]
})
export class LumiLoaderComponent {
  @Input() label = 'Loading your universe...';
}