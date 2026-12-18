import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { GrowthAdventureService } from '../../core/services/growth-adventure.service';
import { DashboardSummaryDto } from '../../core/models/growth-adventure.models';
import { LumiGlassCardComponent } from '../../shared/components/lumi-glass-card.component';
import { LumiMascotAvatarComponent } from '../../shared/components/lumi-mascot-avatar.component';
import { LumiLoaderComponent } from '../../shared/components/lumi-loader.component';

@Component({
  selector: 'lumi-dashboard-home',
  standalone: true,
  imports: [CommonModule, DecimalPipe, RouterLink, LumiGlassCardComponent, LumiMascotAvatarComponent, LumiLoaderComponent],
  template: `
    @if (loading()) { <lumi-loader label="Loading your Lumi universe..." /> } @else if (data(); as d) {
      <div class="hero-row">
        <lumi-glass-card class="comp-banner">
          <div class="comp-flex">
            @if (d.companion) { <lumi-mascot-avatar [species]="d.companion.species" size="lg" /> }
            <div>
              <h1>Hello, {{ authService.currentUser()?.displayName }}!</h1>
              <p>{{ d.companion?.displayName || 'Your Companion' }} • Level {{ d.rewards.level }} ({{ d.rewards.totalXp }} XP) • 🪙 {{ d.rewards.coinBalance }} Coins</p>
              <div class="quick-links">
                <a routerLink="/transactions" class="lumi-btn lumi-btn-primary">+ Log INR Entry</a>
                <a routerLink="/growth" class="lumi-btn lumi-btn-secondary">Habits & Quests</a>
              </div>
            </div>
          </div>
        </lumi-glass-card>
      </div>

      <div class="kpi-grid">
        <lumi-glass-card><span class="lbl">Income ({{ d.cashFlow.month }})</span><div class="val inc">₹{{ d.cashFlow.totalIncome | number:'1.2-2' }}</div></lumi-glass-card>
        <lumi-glass-card><span class="lbl">Expenses ({{ d.cashFlow.month }})</span><div class="val exp">₹{{ d.cashFlow.totalExpense | number:'1.2-2' }}</div></lumi-glass-card>
        <lumi-glass-card><span class="lbl">Net Cash Flow</span><div class="val">₹{{ d.cashFlow.netCashFlow | number:'1.2-2' }}</div></lumi-glass-card>
        <lumi-glass-card><span class="lbl">Active Goals & Habits</span><div class="val">{{ d.savingsGoals.length }} Goals • {{ d.habits.length }} Habits</div></lumi-glass-card>
      </div>
    }
  `,
  styles: [`
    .hero-row { margin-bottom: 1.25rem; } .comp-flex { display: flex; flex-wrap: wrap; align-items: center; gap: 1.25rem; }
    h1 { margin: 0 0 0.3rem; font-size: 1.65rem; } p { margin: 0 0 0.9rem; color: var(--lumi-text-secondary); }
    .quick-links { display: flex; flex-wrap: wrap; gap: 0.65rem; }
    .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 1rem; }
    .lbl { font-size: 0.84rem; color: var(--lumi-text-secondary); font-weight: 600; }
    .val { font-size: 1.4rem; font-weight: 700; margin-top: 0.3rem; }
    .inc { color: #157f6b; } .exp { color: #d94862; }
  `]
})
export class DashboardHomeComponent implements OnInit {
  readonly authService = inject(AuthService);
  private readonly gaService = inject(GrowthAdventureService);
  readonly loading = signal(true);
  readonly data = signal<DashboardSummaryDto | null>(null);

  ngOnInit(): void {
    this.gaService.getDashboard().subscribe({
      next: (res) => { this.data.set(res); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }
}