import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MascotSpecies } from '../../core/models/api.models';
import { LumiGlassCardComponent } from '../../shared/components/lumi-glass-card.component';
import { LumiCompanionStageComponent } from '../../shared/components/companion/lumi-companion-stage.component';

@Component({
  selector: 'lumi-welcome',
  standalone: true,
  imports: [RouterLink, LumiGlassCardComponent, LumiCompanionStageComponent],
  template: `
    <div class="welcome-wrap">
      <lumi-glass-card variant="lavender" class="hero-card">
        <div class="hero-grid">
          <div class="hero-copy">
            <span class="lumi-pill lumi-pill-mint">Money Garden • Growth Garden • Adventure World</span>
            <h1>Your money. Your growth. Your little universe.</h1>
            <p>
              Plan your INR budgets, nurture daily habits, and level up your fantasy companion
              in a calm, playful world built just for you.
            </p>
            <div class="actions">
              <a routerLink="/register" class="lumi-btn lumi-btn-primary">Create Free Account</a>
              <a routerLink="/login" class="lumi-btn lumi-btn-secondary">Sign In</a>
            </div>
          </div>

          <div class="hero-stage">
            <lumi-companion-stage [species]="previewSpecies()" [displayName]="previewSpecies()" size="lg" />
            <div class="species-dots" role="group" aria-label="Preview companions">
              @for (s of speciesList; track s) {
                <button type="button" class="dot-btn" [class.active]="previewSpecies() === s" (click)="previewSpecies.set(s)">
                  {{ s }}
                </button>
              }
            </div>
          </div>
        </div>
      </lumi-glass-card>
    </div>
  `,
  styles: [`
    .welcome-wrap { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 1.5rem; }
    .hero-card { max-width: 920px; width: 100%; }
    .hero-grid { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 2rem; align-items: center; }
    @media (max-width: 760px) { .hero-grid { grid-template-columns: 1fr; text-align: center; } .actions { justify-content: center; } }
    h1 { font-size: clamp(1.85rem, 4vw, 2.55rem); margin: 0.85rem 0; line-height: 1.18; }
    p { color: var(--lumi-text-secondary); font-size: 1.02rem; line-height: 1.62; margin: 0 0 1.65rem; }
    .actions { display: flex; flex-wrap: wrap; gap: 0.85rem; }
    .hero-stage { display: flex; flex-direction: column; align-items: center; gap: 0.75rem; }
    .species-dots { display: flex; flex-wrap: wrap; gap: 0.4rem; justify-content: center; }
    .dot-btn { padding: 0.35rem 0.72rem; border-radius: 999px; border: 1.5px solid rgba(104,110,245,0.22); background: rgba(255,255,255,0.85); font-size: 0.76rem; font-weight: 700; cursor: pointer; }
    .dot-btn.active { background: var(--lumi-periwinkle); color: #fff; border-color: var(--lumi-periwinkle); }
  `]
})
export class WelcomeComponent {
  readonly speciesList: MascotSpecies[] = ['PANDA', 'PUPPY', 'KITTY', 'TEDDY'];
  readonly previewSpecies = signal<MascotSpecies>('PANDA');
}