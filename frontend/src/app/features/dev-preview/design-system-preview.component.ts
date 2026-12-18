import { Component, inject } from '@angular/core';
import { LumiGlassCardComponent } from '../../shared/components/lumi-glass-card.component';
import { LumiProgressRingComponent } from '../../shared/components/lumi-progress-ring.component';
import { LumiProgressBarComponent } from '../../shared/components/lumi-progress-bar.component';
import { LumiGardenPlantComponent } from '../../shared/components/lumi-garden-plant.component';
import { LumiEmptyStateComponent } from '../../shared/components/lumi-empty-state.component';
import { LumiLoaderComponent } from '../../shared/components/lumi-loader.component';
import { LumiRewardToastComponent } from '../../shared/components/lumi-reward-toast.component';
import { RewardFeedbackService } from '../../core/services/reward-feedback.service';

@Component({
  selector: 'lumi-design-system-preview',
  standalone: true,
  imports: [
    LumiGlassCardComponent, LumiProgressRingComponent, LumiProgressBarComponent,
    LumiGardenPlantComponent, LumiEmptyStateComponent, LumiLoaderComponent, LumiRewardToastComponent
  ],
  template: `
    <div class="preview-page">
      <header class="head">
        <span class="lumi-pill">Stage 1 Design System</span>
        <h1>LUMI Visual Primitives Showcase</h1>
        <p>Dev-only preview of layered pastel surfaces, progress indicators, botanical stages, and reward toasts.</p>
      </header>

      <div class="grid">
        <lumi-glass-card variant="lavender" [interactive]="true">
          <h3>Lavender Surface</h3>
          <p>Soft periwinkle tint with specular highlight border.</p>
          <span class="lumi-pill">+40 XP</span>
        </lumi-glass-card>
        <lumi-glass-card variant="mint" [interactive]="true">
          <h3>Mint Surface</h3>
          <p>Calming garden surface for savings & positive cash flow.</p>
          <span class="lumi-pill lumi-pill-mint">On Track</span>
        </lumi-glass-card>
        <lumi-glass-card variant="butter" [interactive]="true">
          <h3>Butter Surface</h3>
          <p>Warm sunlight surface for coins & streaks.</p>
          <span class="lumi-pill lumi-pill-butter">+25 Coins</span>
        </lumi-glass-card>
        <lumi-glass-card variant="sky" [interactive]="true">
          <h3>Sky Surface</h3>
          <p>Airy celestial tint for quests & exploration.</p>
          <button type="button" class="lumi-btn lumi-btn-primary" (click)="triggerToast()">Test Reward Toast</button>
        </lumi-glass-card>
      </div>

      <div class="grid two">
        <lumi-glass-card>
          <h3>Progress Rings & Bars</h3>
          <div class="rings">
            <lumi-progress-ring [percent]="65" centerText="Lvl 3" subLabel="65/100 XP" />
            <lumi-progress-ring [percent]="85" accentColor="#137965" subLabel="Goal" />
          </div>
          <div class="bars">
            <lumi-progress-bar [percent]="55" tone="mint" />
            <lumi-progress-bar [percent]="82" tone="butter" />
            <lumi-progress-bar [percent]="115" [overspent]="true" />
          </div>
        </lumi-glass-card>

        <lumi-glass-card>
          <h3>Botanical Growth Stages</h3>
          <div class="plants">
            <lumi-garden-plant [percent]="0" />
            <lumi-garden-plant [percent]="25" />
            <lumi-garden-plant [percent]="60" />
            <lumi-garden-plant [percent]="100" />
          </div>
          <lumi-loader label="Orbiting star-petal loader..." />
        </lumi-glass-card>
      </div>

      <lumi-empty-state
        title="Custom Illustrated Empty State"
        description="Replaces raw Unicode emojis with bespoke pastel garden artwork." />
      <lumi-reward-toast />
    </div>
  `,
  styles: [`
    .preview-page { max-width: 1040px; margin: 0 auto; padding: 2rem 1.25rem; display: flex; flex-direction: column; gap: 1.5rem; }
    .head h1 { margin: 0.45rem 0 0.25rem; } .head p { margin: 0; color: var(--lumi-text-secondary); }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; }
    .grid.two { grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); }
    .rings, .plants { display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; margin: 0.85rem 0; }
    .bars { display: flex; flex-direction: column; gap: 0.7rem; margin-top: 0.75rem; }
  `]
})
export class DesignSystemPreviewComponent {
  private readonly toast = inject(RewardFeedbackService);
  triggerToast(): void {
    this.toast.show({ title: 'Quest Completed!', subtitle: 'Daily Garden Check-In', xp: 25, coins: 15, tone: 'xp' });
  }
}