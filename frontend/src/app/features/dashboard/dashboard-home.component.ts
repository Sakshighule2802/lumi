import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { GrowthAdventureService } from '../../core/services/growth-adventure.service';
import { RewardFeedbackService } from '../../core/services/reward-feedback.service';
import { CosmeticDto, DashboardSummaryDto, HabitDto } from '../../core/models/growth-adventure.models';
import { BudgetDto, SavingsGoalDto } from '../../core/models/budget-savings.models';
import { CompanionMood } from '../../shared/components/companion/companion.models';
import { LumiCompanionStageComponent } from '../../shared/components/companion/lumi-companion-stage.component';
import { LumiGlassCardComponent } from '../../shared/components/lumi-glass-card.component';
import { LumiProgressRingComponent } from '../../shared/components/lumi-progress-ring.component';
import { LumiProgressBarComponent } from '../../shared/components/lumi-progress-bar.component';
import { LumiGardenPlantComponent } from '../../shared/components/lumi-garden-plant.component';
import { LumiLoaderComponent } from '../../shared/components/lumi-loader.component';

@Component({
  selector: 'lumi-dashboard-home',
  standalone: true,
  imports: [
    CommonModule, DecimalPipe, RouterLink, LumiCompanionStageComponent, LumiGlassCardComponent,
    LumiProgressRingComponent, LumiProgressBarComponent, LumiGardenPlantComponent, LumiLoaderComponent
  ],
  template: `
    @if (loading()) { <lumi-loader label="Opening your Lumi universe..." /> } @else if (data(); as d) {
      <lumi-glass-card variant="lavender" class="hero-card">
        <div class="hero-flex">
          @if (d.companion) {
            <lumi-companion-stage
              [species]="d.companion.species"
              [displayName]="d.companion.displayName"
              [mood]="heroMood()"
              [cosmetics]="cosmetics()"
              size="lg" />
          }
          <div class="hero-info">
            <span class="lumi-pill lumi-pill-butter">{{ d.rewards.coinBalance }} Coins • Level {{ d.rewards.level }}</span>
            <h1>Welcome back, {{ authService.currentUser()?.displayName }}!</h1>
            <p class="sub">{{ d.companion?.displayName || 'Your Companion' }} is cheering you on in {{ d.cashFlow.month }}.</p>
            <div class="xp-row">
              <lumi-progress-ring [percent]="d.rewards.xpIntoCurrentLevel" [size]="74" [centerText]="'Lvl ' + d.rewards.level" />
              <div class="quick-links">
                <a routerLink="/transactions" class="lumi-btn lumi-btn-primary">+ Log INR Entry</a>
                <a routerLink="/growth" class="lumi-btn lumi-btn-secondary">Growth Garden</a>
                <a routerLink="/adventure" class="lumi-btn lumi-btn-secondary">Dressing Room</a>
              </div>
            </div>
          </div>
        </div>
      </lumi-glass-card>

      <div class="kpi-grid">
        <lumi-glass-card variant="mint"><span class="lbl">Income ({{ d.cashFlow.month }})</span><div class="val inc">₹{{ d.cashFlow.totalIncome | number:'1.2-2' }}</div></lumi-glass-card>
        <lumi-glass-card variant="cream"><span class="lbl">Expenses ({{ d.cashFlow.month }})</span><div class="val exp">₹{{ d.cashFlow.totalExpense | number:'1.2-2' }}</div></lumi-glass-card>
        <lumi-glass-card variant="sky"><span class="lbl">Net Cash Flow</span><div class="val">₹{{ d.cashFlow.netCashFlow | number:'1.2-2' }}</div></lumi-glass-card>
      </div>

      <div class="two-col">
        <lumi-glass-card>
          <div class="sec-head"><h2>Budgets & Savings Jars</h2><a routerLink="/budgets-savings" class="more-link">Manage →</a></div>
          @if (d.budgets.length === 0 && d.savingsGoals.length === 0) {
            <p class="empty-txt">No budgets or savings goals yet. Plant your first one in Budgets & Goals.</p>
          } @else {
            <div class="stack">
              @for (b of d.budgets.slice(0, 3); track b.id) {
                <div class="mini-row">
                  <div class="row-top"><strong>{{ b.categoryName }}</strong><span>₹{{ b.spentAmount | number:'1.0-0' }} / ₹{{ b.limitAmount | number:'1.0-0' }}</span></div>
                  <lumi-progress-bar [percent]="budgetPct(b)" [overspent]="b.overspent" tone="mint" />
                </div>
              }
              @for (g of d.savingsGoals.slice(0, 2); track g.id) {
                <div class="goal-mini">
                  <lumi-garden-plant [percent]="goalPct(g)" />
                  <div class="goal-txt"><strong>{{ g.title }}</strong><small>₹{{ g.savedAmount | number:'1.0-0' }} / ₹{{ g.targetAmount | number:'1.0-0' }}</small></div>
                </div>
              }
            </div>
          }
        </lumi-glass-card>

        <lumi-glass-card variant="mint">
          <div class="sec-head"><h2>Today's Habits & Quests</h2><a routerLink="/growth" class="more-link">Open Garden →</a></div>
          @if (d.habits.length === 0) {
            <p class="empty-txt">No habits planted yet. Visit Growth Garden to start a streak.</p>
          } @else {
            <div class="stack">
              @for (h of d.habits.slice(0, 4); track h.id) {
                @if (h.active) {
                  <div class="habit-mini">
                    <div><strong>{{ h.title }}</strong><div class="streak-sub">{{ h.currentStreak }}d streak</div></div>
                    <button type="button" class="lumi-btn lumi-btn-primary" [disabled]="h.completedToday" (click)="quickCompleteHabit(h)">
                      {{ h.completedToday ? '✓ Done' : 'Check Off' }}
                    </button>
                  </div>
                }
              }
            </div>
          }
        </lumi-glass-card>
      </div>
    }
  `,
  styles: [`
    .hero-card { margin-bottom: 1.25rem; display: block; }
    .hero-flex { display: flex; flex-wrap: wrap; align-items: center; gap: 1.75rem; }
    .hero-info { flex: 1; min-width: 250px; }
    h1 { margin: 0.45rem 0 0.25rem; font-size: clamp(1.5rem, 3vw, 1.95rem); }
    .sub { margin: 0 0 1rem; color: var(--lumi-text-secondary); }
    .xp-row { display: flex; flex-wrap: wrap; align-items: center; gap: 1rem; }
    .quick-links { display: flex; flex-wrap: wrap; gap: 0.55rem; }
    .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 1.25rem; }
    .lbl { font-size: 0.84rem; color: var(--lumi-text-secondary); font-weight: 600; }
    .val { font-size: 1.5rem; font-weight: 800; font-family: var(--lumi-font-display); margin-top: 0.25rem; }
    .inc { color: #137965; } .exp { color: #d64561; }
    .two-col { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.25rem; align-items: start; }
    .sec-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.85rem; }
    .sec-head h2 { margin: 0; font-size: 1.1rem; }
    .more-link { font-size: 0.84rem; font-weight: 700; color: var(--lumi-periwinkle-dark); text-decoration: none; }
    .empty-txt { color: var(--lumi-text-secondary); font-size: 0.9rem; margin: 0.4rem 0; }
    .stack { display: flex; flex-direction: column; gap: 0.7rem; }
    .mini-row, .habit-mini { padding: 0.75rem 0.9rem; border-radius: var(--lumi-radius-md); background: rgba(255,255,255,0.85); border: 1px solid var(--lumi-border-subtle); }
    .row-top { display: flex; justify-content: space-between; font-size: 0.86rem; margin-bottom: 0.4rem; }
    .goal-mini { display: flex; align-items: center; gap: 0.75rem; padding: 0.65rem 0.85rem; border-radius: var(--lumi-radius-md); background: rgba(255,255,255,0.85); border: 1px solid var(--lumi-border-subtle); }
    .goal-txt strong { display: block; font-size: 0.92rem; } .goal-txt small { color: var(--lumi-text-secondary); font-size: 0.8rem; }
    .habit-mini { display: flex; justify-content: space-between; align-items: center; gap: 0.6rem; }
    .streak-sub { font-size: 0.78rem; color: var(--lumi-text-secondary); }
  `]
})
export class DashboardHomeComponent implements OnInit {
  readonly authService = inject(AuthService);
  private readonly gaService = inject(GrowthAdventureService);
  private readonly toast = inject(RewardFeedbackService);

  readonly loading = signal(true);
  readonly data = signal<DashboardSummaryDto | null>(null);
  readonly cosmetics = signal<CosmeticDto[]>([]);
  readonly heroMood = signal<CompanionMood>('IDLE');

  ngOnInit(): void { this.reload(); }
  budgetPct(b: BudgetDto): number { return b.limitAmount > 0 ? Math.round((b.spentAmount / b.limitAmount) * 100) : 0; }
  goalPct(g: SavingsGoalDto): number { return g.targetAmount > 0 ? Math.round((g.savedAmount / g.targetAmount) * 100) : 0; }

  reload(): void {
    this.gaService.getCosmetics().subscribe((c) => this.cosmetics.set(c));
    this.gaService.getDashboard().subscribe({
      next: (res) => { this.data.set(res); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  quickCompleteHabit(h: HabitDto): void {
    this.gaService.completeHabit(h.id).subscribe((updated) => {
      this.heroMood.set('HAPPY');
      this.toast.show({ title: `${h.title} checked off!`, subtitle: `${updated.currentStreak}-day streak`, tone: 'xp' });
      setTimeout(() => this.heroMood.set('IDLE'), 2400);
      this.reload();
    });
  }
}