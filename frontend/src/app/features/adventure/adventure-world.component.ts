import { Component, OnInit, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { GrowthAdventureService } from '../../core/services/growth-adventure.service';
import { AchievementDto, CosmeticDto, RewardSummaryDto } from '../../core/models/growth-adventure.models';
import { ApiErrorResponse } from '../../core/models/api.models';
import { LumiGlassCardComponent } from '../../shared/components/lumi-glass-card.component';
import { LumiLoaderComponent } from '../../shared/components/lumi-loader.component';

@Component({
  selector: 'lumi-adventure-world',
  standalone: true,
  imports: [LumiGlassCardComponent, LumiLoaderComponent],
  template: `
    <div class="page-head">
      <h1>Adventure World</h1>
      <p>Track XP levels, unlock achievements, and spend coins in your companion closet.</p>
    </div>
    @if (err()) { <div class="lumi-alert-error" role="alert">{{ err() }}</div> }
    @if (loading()) { <lumi-loader label="Loading adventure world..." /> } @else {
      @if (rewards(); as r) {
        <div class="kpi-row">
          <lumi-glass-card><span class="lbl">Companion Level</span><div class="val">Level {{ r.level }}</div></lumi-glass-card>
          <lumi-glass-card><span class="lbl">Total XP</span><div class="val">{{ r.totalXp }} XP ({{ r.xpIntoCurrentLevel }}/{{ r.xpForNextLevel }})</div></lumi-glass-card>
          <lumi-glass-card><span class="lbl">Coin Balance</span><div class="val">🪙 {{ r.coinBalance }} Coins</div></lumi-glass-card>
        </div>
      }
      <div class="two-col">
        <lumi-glass-card>
          <h2>Achievements</h2>
          <div class="stack">
            @for (a of achievements(); track a.id) {
              <div class="card-item" [class.unlocked]="a.unlocked">
                <div class="top"><strong>{{ a.title }}</strong><span>{{ a.unlocked ? '🏆 Unlocked' : '🔒 Locked' }}</span></div>
                <div class="muted">{{ a.description }}</div>
              </div>
            }
          </div>
        </lumi-glass-card>
        <lumi-glass-card>
          <h2>Companion Closet</h2>
          <div class="stack">
            @for (c of cosmetics(); track c.id) {
              <div class="card-item">
                <div class="top"><strong>{{ c.name }}</strong><span class="slot">{{ c.slot }}</span></div>
                <div class="muted">Cost: 🪙 {{ c.coinCost }} coins</div>
                @if (!c.unlocked) {
                  <button type="button" class="lumi-btn lumi-btn-primary" (click)="unlock(c)">Unlock ({{ c.coinCost }} 🪙)</button>
                } @else {
                  <button type="button" class="lumi-btn lumi-btn-secondary" [disabled]="c.equipped" (click)="equip(c)">
                    {{ c.equipped ? '✓ Equipped' : 'Equip' }}
                  </button>
                }
              </div>
            }
          </div>
        </lumi-glass-card>
      </div>
    }
  `,
  styles: [`
    .page-head { margin-bottom: 1.25rem; }
    .kpi-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 1rem; margin-bottom: 1.25rem; }
    .lbl { font-size: 0.85rem; color: var(--lumi-text-secondary); font-weight: 600; }
    .val { font-size: 1.4rem; font-weight: 700; margin-top: 0.25rem; }
    .two-col { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.25rem; align-items: start; }
    .stack { display: flex; flex-direction: column; gap: 0.75rem; }
    .card-item { padding: 0.9rem 1rem; border-radius: 12px; background: rgba(255,255,255,0.72); border: 1px solid rgba(108,114,247,0.18); }
    .card-item.unlocked { background: rgba(184,242,230,0.45); border-color: #157f6b; }
    .top { display: flex; justify-content: space-between; align-items: center; }
    .slot { padding: 0.2rem 0.55rem; border-radius: 999px; background: var(--lumi-lavender); font-size: 0.75rem; font-weight: 700; }
    .muted { font-size: 0.84rem; color: var(--lumi-text-secondary); margin: 0.3rem 0 0.65rem; }
  `]
})
export class AdventureWorldComponent implements OnInit {
  private readonly gaService = inject(GrowthAdventureService);
  readonly rewards = signal<RewardSummaryDto | null>(null);
  readonly achievements = signal<AchievementDto[]>([]);
  readonly cosmetics = signal<CosmeticDto[]>([]);
  readonly loading = signal(true);
  readonly err = signal<string | null>(null);

  ngOnInit(): void { this.reload(); }

  reload(): void {
    this.loading.set(true);
    this.gaService.getDashboard().subscribe({
      next: (d) => { this.rewards.set(d.rewards); this.achievements.set(d.achievements); this.loading.set(false); },
      error: () => { this.err.set('Failed to load adventure world.'); this.loading.set(false); }
    });
    this.gaService.getCosmetics().subscribe((c) => this.cosmetics.set(c));
  }

  unlock(c: CosmeticDto): void {
    this.err.set(null);
    this.gaService.unlockCosmetic(c.id).subscribe({
      next: () => this.reload(),
      error: (e: HttpErrorResponse) => this.err.set((e.error as ApiErrorResponse)?.message ?? 'Unlock failed.')
    });
  }

  equip(c: CosmeticDto): void {
    this.gaService.equipCosmetic(c.slot, c.id).subscribe(() => this.reload());
  }
}