import { Component, Input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { TransactionDto } from '../../core/models/transaction.models';

export interface CategorySlice {
  name: string;
  amount: number;
  percent: number;
  color: string;
  dashArray: string;
  dashOffset: number;
}

@Component({
  selector: 'lumi-category-chart',
  standalone: true,
  imports: [DecimalPipe],
  template: `
    @if (slices.length === 0) {
      <p class="empty-note">Log an INR expense this month to see your category breakdown.</p>
    } @else {
      <div class="chart-wrap">
        <svg viewBox="0 0 120 120" class="donut" role="img" aria-label="Monthly expenses by category">
          <circle cx="60" cy="60" r="44" fill="none" stroke="rgba(104,110,245,0.12)" stroke-width="16" />
          @for (s of slices; track s.name) {
            <circle
              cx="60" cy="60" r="44" fill="none"
              [attr.stroke]="s.color"
              stroke-width="16"
              [attr.stroke-dasharray]="s.dashArray"
              [attr.stroke-dashoffset]="s.dashOffset" />
          }
        </svg>
        <div class="legend">
          @for (s of slices; track s.name) {
            <div class="leg-row">
              <span class="swatch" [style.background]="s.color"></span>
              <span class="cat-name">{{ s.name }}</span>
              <strong>₹{{ s.amount | number:'1.0-0' }} ({{ s.percent }}%)</strong>
            </div>
          }
        </div>
      </div>
    }
  `,
  styles: [`
    .empty-note { color: var(--lumi-text-secondary); font-size: 0.9rem; margin: 0.5rem 0; }
    .chart-wrap { display: flex; flex-wrap: wrap; align-items: center; gap: 1.25rem; }
    .donut { width: 128px; height: 128px; transform: rotate(-90deg); flex-shrink: 0; }
    .legend { flex: 1; min-width: 190px; display: flex; flex-direction: column; gap: 0.45rem; }
    .leg-row { display: flex; align-items: center; gap: 0.5rem; font-size: 0.85rem; }
    .swatch { width: 11px; height: 11px; border-radius: 4px; flex-shrink: 0; }
    .cat-name { flex: 1; color: var(--lumi-text-secondary); }
  `]
})
export class LumiCategoryChartComponent {
  @Input() transactions: TransactionDto[] = [];

  private readonly palette = ['#686ef5', '#34bfa3', '#f59e0b', '#ec6b88', '#6bb5ff', '#9b7ef7', '#52c49b'];

  get slices(): CategorySlice[] {
    const expenses = this.transactions.filter((t) => t.type === 'EXPENSE');
    const total = expenses.reduce((acc, t) => acc + Number(t.amount), 0);
    if (total <= 0) return [];

    const grouped = new Map<string, number>();
    for (const tx of expenses) {
      grouped.set(tx.categoryName, (grouped.get(tx.categoryName) ?? 0) + Number(tx.amount));
    }

    const circ = 2 * Math.PI * 44;
    let offset = 0;
    return Array.from(grouped.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, amount], idx) => {
        const ratio = amount / total;
        const len = ratio * circ;
        const slice: CategorySlice = {
          name,
          amount,
          percent: Math.round(ratio * 100),
          color: this.palette[idx % this.palette.length],
          dashArray: `${len} ${circ - len}`,
          dashOffset: -offset
        };
        offset += len;
        return slice;
      });
  }
}