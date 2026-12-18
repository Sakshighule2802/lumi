import { Component, inject } from '@angular/core';
import { RewardFeedbackService } from '../../core/services/reward-feedback.service';

@Component({
  selector: 'lumi-reward-toast',
  standalone: true,
  template: `
    <div class="toast-stack" aria-live="polite" aria-atomic="true">
      @for (t of feedback.toasts(); track t.id) {
        <div class="toast-card" [class]="'toast-card tone-' + t.tone">
          <div class="toast-body">
            <strong>{{ t.title }}</strong>
            @if (t.subtitle) { <small>{{ t.subtitle }}</small> }
            @if (t.xp || t.coins) {
              <div class="badges">
                @if (t.xp) { <span class="lumi-pill">+{{ t.xp }} XP</span> }
                @if (t.coins) { <span class="lumi-pill lumi-pill-butter">+{{ t.coins }} Coins</span> }
              </div>
            }
          </div>
          <button type="button" class="close-btn" aria-label="Dismiss notification" (click)="feedback.dismiss(t.id)">×</button>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-stack { position: fixed; right: 1.25rem; bottom: 1.25rem; z-index: 90; display: flex; flex-direction: column; gap: 0.65rem; max-width: 340px; width: calc(100vw - 2.5rem); }
    .toast-card { display: flex; align-items: flex-start; justify-content: space-between; gap: 0.75rem; padding: 0.9rem 1rem; border-radius: var(--lumi-radius-md); background: var(--lumi-surface-elevated); border: 1.5px solid var(--lumi-border-subtle); box-shadow: var(--lumi-shadow-lg); animation: slideUp 0.25s ease; }
    .tone-xp { border-color: rgba(104, 110, 245, 0.35); background: linear-gradient(145deg, #ffffff, #eef0ff); }
    .tone-achievement { border-color: rgba(19, 121, 101, 0.35); background: linear-gradient(145deg, #ffffff, #e6fbf5); }
    .toast-body strong { display: block; font-size: 0.94rem; }
    .toast-body small { display: block; color: var(--lumi-text-secondary); font-size: 0.82rem; margin-top: 0.15rem; }
    .badges { display: flex; gap: 0.4rem; margin-top: 0.45rem; }
    .close-btn { border: none; background: transparent; font-size: 1.2rem; line-height: 1; color: var(--lumi-text-muted); cursor: pointer; padding: 0.15rem 0.35rem; }
    @keyframes slideUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  `]
})
export class LumiRewardToastComponent {
  readonly feedback = inject(RewardFeedbackService);
}