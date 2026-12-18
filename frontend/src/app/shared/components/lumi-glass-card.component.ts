import { Component, Input } from '@angular/core';

@Component({
  selector: 'lumi-glass-card',
  standalone: true,
  template: `
    <section class="glass-card" [class.padded]="padded">
      <ng-content />
    </section>
  `,
  styles: [`
    .glass-card {
      background: var(--lumi-glass-bg);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      border: 1px solid var(--lumi-glass-border);
      border-radius: var(--lumi-radius-lg);
      box-shadow: var(--lumi-shadow);
    }
    .padded {
      padding: 1.5rem;
    }
  `]
})
export class LumiGlassCardComponent {
  @Input() padded = true;
}