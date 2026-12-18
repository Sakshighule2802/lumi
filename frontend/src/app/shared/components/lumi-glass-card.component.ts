import { Component, Input } from '@angular/core';

export type LumiCardVariant = 'default' | 'lavender' | 'mint' | 'sky' | 'butter' | 'cream';

@Component({
  selector: 'lumi-glass-card',
  standalone: true,
  template: `
    <section
      class="lumi-card"
      [class]="'lumi-card variant-' + variant"
      [class.padded]="padded"
      [class.interactive]="interactive">
      <ng-content />
    </section>
  `,
  styles: [`
    .lumi-card {
      position: relative;
      border-radius: var(--lumi-radius-lg);
      border: 1px solid var(--lumi-border-subtle);
      box-shadow: var(--lumi-shadow), inset 0 1px 0 var(--lumi-border-highlight);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
    }
    .padded { padding: 1.15rem 1.25rem; }
    .interactive:hover {
      transform: translateY(-2px);
      box-shadow: var(--lumi-shadow-lg), inset 0 1px 0 var(--lumi-border-highlight);
      border-color: rgba(104, 110, 245, 0.3);
    }
    .variant-default { background: linear-gradient(160deg, rgba(255,255,255,0.92), rgba(246,247,255,0.82)); }
    .variant-lavender { background: linear-gradient(155deg, rgba(236,238,255,0.92), rgba(255,255,255,0.86)); }
    .variant-mint { background: linear-gradient(155deg, rgba(238,252,248,0.94), rgba(212,247,238,0.72)); border-color: rgba(19,121,101,0.16); }
    .variant-sky { background: linear-gradient(155deg, rgba(240,248,255,0.94), rgba(214,235,255,0.75)); border-color: rgba(65,134,214,0.18); }
    .variant-butter { background: linear-gradient(155deg, rgba(255,253,240,0.95), rgba(255,244,194,0.78)); border-color: rgba(140,107,0,0.16); }
    .variant-cream { background: linear-gradient(155deg, rgba(255,253,249,0.95), rgba(255,236,227,0.72)); border-color: rgba(196,112,84,0.16); }
  `]
})
export class LumiGlassCardComponent {
  @Input() padded = true;
  @Input() variant: LumiCardVariant = 'default';
  @Input() interactive = false;
}