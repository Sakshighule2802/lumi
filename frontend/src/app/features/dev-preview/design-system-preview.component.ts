import { Component, computed, inject, signal } from '@angular/core';
import { MascotSpecies } from '../../core/models/api.models';
import { CosmeticDto } from '../../core/models/growth-adventure.models';
import { CompanionMood } from '../../shared/components/companion/companion.models';
import { LumiCompanionStageComponent } from '../../shared/components/companion/lumi-companion-stage.component';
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
    LumiCompanionStageComponent, LumiGlassCardComponent, LumiProgressRingComponent,
    LumiProgressBarComponent, LumiGardenPlantComponent, LumiEmptyStateComponent,
    LumiLoaderComponent, LumiRewardToastComponent
  ],
  template: `
    <div class="preview-page">
      <header class="head">
        <span class="lumi-pill">Stage 1 & 2 Dev Showcase</span>
        <h1>LUMI Companion & Design System</h1>
        <p>Tap your companion to pet them, switch species, test reactions, and toggle equipped cosmetics.</p>
      </header>

      <lumi-glass-card variant="lavender">
        <div class="comp-demo">
          <lumi-companion-stage
            [species]="species()"
            [displayName]="species()"
            [mood]="mood()"
            [cosmetics]="activeCosmetics()"
            size="hero" />

          <div class="controls">
            <h3>1. Choose Species</h3>
            <div class="pill-row">
              @for (s of speciesList; track s) {
                <button type="button" class="chip" [class.on]="species() === s" (click)="species.set(s)">{{ s }}</button>
              }
            </div>

            <h3>2. Test Reaction State</h3>
            <div class="pill-row">
              @for (m of moodList; track m) {
                <button type="button" class="chip" [class.on]="mood() === m" (click)="mood.set(m)">{{ m }}</button>
              }
            </div>

            <h3>3. Toggle Equipped Cosmetics</h3>
            <div class="pill-row">
              <button type="button" class="chip" [class.on]="hatOn()" (click)="hatOn.set(!hatOn())">Starlight Crown</button>
              <button type="button" class="chip" [class.on]="scarfOn()" (click)="scarfOn.set(!scarfOn())">Lavender Scarf</button>
              <button type="button" class="chip" [class.on]="outfitOn()" (click)="outfitOn.set(!outfitOn())">Pastel Outfit</button>
              <button type="button" class="chip" [class.on]="meadowOn()" (click)="meadowOn.set(!meadowOn())">Meadow Habitat</button>
            </div>
          </div>
        </div>
      </lumi-glass-card>

      <div class="grid two">
        <lumi-glass-card>
          <h3>Progress Rings & Bars</h3>
          <div class="rings">
            <lumi-progress-ring [percent]="65" centerText="Lvl 3" subLabel="65/100 XP" />
            <lumi-progress-ring [percent]="85" accentColor="#137965" subLabel="Goal" />
            <button type="button" class="lumi-btn lumi-btn-primary" (click)="triggerToast()">Test Reward Toast</button>
          </div>
          <div class="bars">
            <lumi-progress-bar [percent]="55" tone="mint" />
            <lumi-progress-bar [percent]="115" [overspent]="true" />
          </div>
        </lumi-glass-card>

        <lumi-glass-card>
          <h3>Botanical Growth Stages</h3>
          <div class="rings">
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
    .comp-demo { display: flex; flex-wrap: wrap; align-items: center; gap: 2rem; }
    .controls { flex: 1; min-width: 260px; }
    .controls h3 { margin: 0.85rem 0 0.45rem; font-size: 0.95rem; }
    .pill-row { display: flex; flex-wrap: wrap; gap: 0.45rem; }
    .chip { padding: 0.42rem 0.85rem; border-radius: 999px; border: 1.5px solid rgba(104,110,245,0.25); background: #fff; font-weight: 600; font-size: 0.82rem; cursor: pointer; }
    .chip.on { background: var(--lumi-periwinkle); color: #fff; border-color: var(--lumi-periwinkle); }
    .grid.two { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1rem; }
    .rings { display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; margin: 0.85rem 0; }
    .bars { display: flex; flex-direction: column; gap: 0.7rem; margin-top: 0.75rem; }
  `]
})
export class DesignSystemPreviewComponent {
  private readonly toast = inject(RewardFeedbackService);
  readonly speciesList: MascotSpecies[] = ['PUPPY', 'KITTY', 'TEDDY', 'PANDA'];
  readonly moodList: CompanionMood[] = ['IDLE', 'PETTING', 'HAPPY', 'CELEBRATE', 'SLEEPY', 'SURPRISED'];
  readonly species = signal<MascotSpecies>('PUPPY');
  readonly mood = signal<CompanionMood>('IDLE');
  readonly hatOn = signal(true);
  readonly scarfOn = signal(true);
  readonly outfitOn = signal(false);
  readonly meadowOn = signal(true);

  readonly activeCosmetics = computed<CosmeticDto[]>(() => [
    { id: '1', slot: 'HAT', name: 'Starlight Crown', speciesCompatibility: 'ALL', assetKey: 'hat-star-crown', coinCost: 30, unlocked: true, equipped: this.hatOn() },
    { id: '2', slot: 'ACCESSORY', name: 'Lavender Scarf', speciesCompatibility: 'ALL', assetKey: 'acc-lavender-scarf', coinCost: 20, unlocked: true, equipped: this.scarfOn() },
    { id: '3', slot: 'OUTFIT', name: 'Pastel Stripes', speciesCompatibility: 'ALL', assetKey: 'outfit-pastel', coinCost: 25, unlocked: true, equipped: this.outfitOn() },
    { id: '4', slot: 'BACKGROUND', name: 'Pastel Meadow', speciesCompatibility: 'ALL', assetKey: 'bg-meadow-glow', coinCost: 40, unlocked: true, equipped: this.meadowOn() }
  ]);

  triggerToast(): void {
    this.toast.show({ title: 'Quest Completed!', subtitle: 'Daily Garden Check-In', xp: 25, coins: 15, tone: 'xp' });
  }
}