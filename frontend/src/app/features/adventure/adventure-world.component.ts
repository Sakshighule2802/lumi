import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { GrowthAdventureService } from '../../core/services/growth-adventure.service';
import { RewardFeedbackService } from '../../core/services/reward-feedback.service';
import { AchievementDto, CosmeticDto, CosmeticSlot, DashboardSummaryDto } from '../../core/models/growth-adventure.models';
import { ApiErrorResponse } from '../../core/models/api.models';
import { CompanionMood } from '../../shared/components/companion/companion.models';
import { LumiCompanionStageComponent } from '../../shared/components/companion/lumi-companion-stage.component';
import { LumiGlassCardComponent } from '../../shared/components/lumi-glass-card.component';
import { LumiProgressRingComponent } from '../../shared/components/lumi-progress-ring.component';
import { LumiLoaderComponent } from '../../shared/components/lumi-loader.component';

@Component({
  selector: 'lumi-adventure-world',
  standalone: true,
  imports: [LumiCompanionStageComponent, LumiGlassCardComponent, LumiProgressRingComponent, LumiLoaderComponent],
  template: `
    <div class="page-head">
      <span class="lumi-pill">Adventure World</span>
      <h1>Companion Dressing Room & Trophy Hall</h1>
      <p>Equip unlocked hats, scarves, outfits, and habitats live on your companion.</p>
    </div>

    @if (err()) { <div class="lumi-alert-error" role="alert">{{ err() }}</div> }
    @if (loading()) { <lumi-loader label="Entering Adventure World..." /> } @else if (dash(); as d) {
      <lumi-glass-card variant="lavender" class="stage-banner">
        <div class="banner-grid">
          @if (d.companion) {
            <lumi-companion-stage
              [species]="d.companion.species"
              [displayName]="d.companion.displayName"
              [mood]="stageMood()"
              [cosmetics]="cosmetics()"
              size="hero" />
          }
          <div class="stats-col">
            <h2>{{ d.companion?.displayName || 'Your Companion' }}</h2>
            <div class="ring-row">
              <lumi-progress-ring
                [percent]="d.rewards.xpIntoCurrentLevel"
                [centerText]="'Lvl ' + d.rewards.level"
                [subLabel]="d.rewards.xpIntoCurrentLevel + '/100 XP'" />
              <div class="stat-pills">
                <div class="stat-box"><span>Total XP</span><strong>{{ d.rewards.totalXp }} XP</strong></div>
                <div class="stat-box butter"><span>Coin Pouch</span><strong>{{ d.rewards.coinBalance }} Coins</strong></div>
              </div>
            </div>
          </div>
        </div>
      </lumi-glass-card>

      <div class="two-col">
        <lumi-glass-card>
          <div class="sec-head">
            <h2>Companion Closet</h2>
            <div class="slot-tabs">
              @for (slot of slots; track slot) {
                <button type="button" class="tab" [class.active]="selectedSlot() === slot" (click)="selectedSlot.set(slot)">{{ slot }}</button>
              }
            </div>
          </div>
          <div class="stack">
            @for (c of filteredCosmetics(); track c.id) {
              <div class="item-card" [class.equipped]="c.equipped">
                <div>
                  <strong>{{ c.name }}</strong>
                  <div class="muted">{{ c.slot }} • {{ c.unlocked ? 'Unlocked' : c.coinCost + ' Coins' }}</div>
                </div>
                @if (!c.unlocked) {
                  <button type="button" class="lumi-btn lumi-btn-primary" (click)="unlock(c)">Unlock ({{ c.coinCost }})</button>
                } @else {
                  <button type="button" class="lumi-btn lumi-btn-secondary" [disabled]="c.equipped" (click)="equip(c)">
                    {{ c.equipped ? '✓ Equipped' : 'Equip' }}
                  </button>
                }
              </div>
            }
          </div>
        </lumi-glass-card>

        <lumi-glass-card>
          <h2>Achievements</h2>
          <div class="stack">
            @for (a of achievements(); track a.id) {
              <div class="item-card" [class.unlocked]="a.unlocked">
                <div>
                  <strong>{{ a.title }}</strong>
                  <div class="muted">{{ a.description }}</div>
                </div>
                <span class="lumi-pill" [class.lumi-pill-mint]="a.unlocked">{{ a.unlocked ? 'Unlocked' : 'Locked' }}</span>
              </div>
            }
          </div>
        </lumi-glass-card>
      </div>
    }
  `,
  styles: [`
    .page-head { margin-bottom: 1.25rem; } .page-head h1 { margin: 0.4rem 0 0.25rem; } .page-head p { margin: 0; color: var(--lumi-text-secondary); }
    .stage-banner { margin-bottom: 1.25rem; }
    .banner-grid { display: flex; flex-wrap: wrap; align-items: center; gap: 2rem; }
    .stats-col { flex: 1; min-width: 240px; } .stats-col h2 { margin: 0 0 0.85rem; }
    .ring-row { display: flex; flex-wrap: wrap; align-items: center; gap: 1.25rem; }
    .stat-pills { display: flex; flex-wrap: wrap; gap: 0.75rem; }
    .stat-box { padding: 0.75rem 1rem; border-radius: var(--lumi-radius-md); background: rgba(255,255,255,0.85); border: 1px solid var(--lumi-border-subtle); }
    .stat-box.butter { background: var(--lumi-butter-50); }
    .stat-box span { display: block; font-size: 0.78rem; color: var(--lumi-text-secondary); }
    .stat-box strong { font-size: 1.15rem; }
    .two-col { display: grid; grid-template-columns: repeat(auto-fit, minmax(310px, 1fr)); gap: 1.25rem; align-items: start; }
    .sec-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.5rem; margin-bottom: 0.9rem; }
    .sec-head h2 { margin: 0; }
    .slot-tabs { display: flex; flex-wrap: wrap; gap: 0.35rem; }
    .tab { padding: 0.3rem 0.65rem; border-radius: 999px; border: 1px solid var(--lumi-border-subtle); background: #fff; font-size: 0.74rem; font-weight: 700; cursor: pointer; }
    .tab.active { background: var(--lumi-periwinkle); color: #fff; }
    .stack { display: flex; flex-direction: column; gap: 0.7rem; }
    .item-card { display: flex; justify-content: space-between; align-items: center; gap: 0.75rem; padding: 0.85rem 1rem; border-radius: var(--lumi-radius-md); background: rgba(255,255,255,0.78); border: 1px solid var(--lumi-border-subtle); }
    .item-card.equipped, .item-card.unlocked { background: var(--lumi-mint-50); border-color: rgba(19,121,101,0.28); }
    .muted { font-size: 0.82rem; color: var(--lumi-text-secondary); margin-top: 0.2rem; }
  `]
})
export class AdventureWorldComponent implements OnInit {
  private readonly gaService = inject(GrowthAdventureService);
  private readonly toast = inject(RewardFeedbackService);

  readonly dash = signal<DashboardSummaryDto | null>(null);
  readonly achievements = signal<AchievementDto[]>([]);
  readonly cosmetics = signal<CosmeticDto[]>([]);
  readonly selectedSlot = signal<'ALL' | CosmeticSlot>('ALL');
  readonly stageMood = signal<CompanionMood>('IDLE');
  readonly loading = signal(true);
  readonly err = signal<string | null>(null);
  readonly slots: ('ALL' | CosmeticSlot)[] = ['ALL', 'HAT', 'ACCESSORY', 'OUTFIT', 'BACKGROUND'];

  readonly filteredCosmetics = computed(() => {
    const slot = this.selectedSlot();
    return slot === 'ALL' ? this.cosmetics() : this.cosmetics().filter((c) => c.slot === slot);
  });

  ngOnInit(): void { this.reload(); }

  reload(): void {
    this.loading.set(true);
    this.gaService.getDashboard().subscribe({
      next: (d) => { this.dash.set(d); this.achievements.set(d.achievements); this.loading.set(false); },
      error: () => { this.err.set('Failed to load adventure world.'); this.loading.set(false); }
    });
    this.gaService.getCosmetics().subscribe((c) => this.cosmetics.set(c));
  }

  unlock(c: CosmeticDto): void {
    this.err.set(null);
    this.gaService.unlockCosmetic(c.id).subscribe({
      next: () => {
        this.celebrate(`Unlocked ${c.name}!`);
        this.reload();
      },
      error: (e: HttpErrorResponse) => this.err.set((e.error as ApiErrorResponse)?.message ?? 'Unlock failed.')
    });
  }

  equip(c: CosmeticDto): void {
    this.gaService.equipCosmetic(c.slot, c.id).subscribe(() => {
      this.celebrate(`Equipped ${c.name}!`);
      this.reload();
    });
  }

  private celebrate(title: string): void {
    this.stageMood.set('CELEBRATE');
    this.toast.show({ title, tone: 'achievement' });
    setTimeout(() => this.stageMood.set('IDLE'), 2600);
  }
}