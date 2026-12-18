import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

import { AuthService } from '../../core/services/auth.service';
import { TransactionService } from '../../core/services/transaction.service';
import { RewardFeedbackService } from '../../core/services/reward-feedback.service';
import { getLocalTodayIso } from '../../core/utils/local-date.util';

import {
  CategoryDto,
  MonthlyCashFlowDto,
  TransactionDto,
  TransactionType
} from '../../core/models/transaction.models';

import { ApiErrorResponse } from '../../core/models/api.models';

import { LumiGlassCardComponent } from '../../shared/components/lumi-glass-card.component';
import { LumiCategoryChartComponent } from '../../shared/components/lumi-category-chart.component';
import { LumiEmptyStateComponent } from '../../shared/components/lumi-empty-state.component';
import { LumiLoaderComponent } from '../../shared/components/lumi-loader.component';

@Component({
  selector: 'lumi-transactions',
  standalone: true,
  imports: [
    CommonModule,
    DecimalPipe,
    ReactiveFormsModule,
    LumiGlassCardComponent,
    LumiCategoryChartComponent,
    LumiEmptyStateComponent,
    LumiLoaderComponent
  ],
  templateUrl: './transactions.component.html',
  styles: [`
    .page-head {
      margin-bottom: 1.25rem;
    }

    .page-head h1 {
      margin: 0.4rem 0 0.25rem;
    }

    .page-head p {
      margin: 0;
      color: var(--lumi-text-secondary);
    }

    .summary-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
      margin-bottom: 1.25rem;
    }

    .kpi-label {
      font-size: 0.84rem;
      color: var(--lumi-text-secondary);
      font-weight: 600;
    }

    .kpi-val {
      font-size: 1.55rem;
      font-weight: 800;
      font-family: var(--lumi-font-display);
      margin-top: 0.3rem;
    }

    .income {
      color: #137965;
    }

    .expense {
      color: #d64561;
    }

    .chart-card {
      margin-bottom: 1.25rem;
      display: block;
    }

    .chart-card h2 {
      margin: 0 0 0.85rem;
      font-size: 1.1rem;
    }

    .layout-grid {
      display: grid;
      grid-template-columns: minmax(280px, 340px) 1fr;
      gap: 1.25rem;
      align-items: start;
    }

    @media (max-width: 820px) {
      .layout-grid {
        grid-template-columns: 1fr;
      }
    }

    .type-toggle {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.5rem;
      margin-bottom: 1rem;
    }

    .type-toggle button {
      padding: 0.55rem;
      border-radius: 10px;
      border: 1.5px solid var(--lumi-border-subtle);
      background: #fff;
      font-weight: 700;
      cursor: pointer;
    }

    .type-toggle button.active {
      background: var(--lumi-periwinkle);
      color: #fff;
    }

    .btn-row {
      display: flex;
      gap: 0.6rem;
    }

    .list-head {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 1rem;
    }

    .list-head h2 {
      margin: 0;
    }

    .filters {
      display: flex;
      flex-wrap: wrap;
      gap: 0.45rem;
    }

    .filters input,
    .filters select {
      padding: 0.45rem 0.65rem;
      border-radius: 8px;
      border: 1px solid var(--lumi-border-subtle);
      background: #fff;
      font-size: 0.85rem;
    }

    .tx-list {
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
    }

    .tx-row {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 0.6rem;
      padding: 0.8rem 0.95rem;
      border-radius: var(--lumi-radius-md);
      background: rgba(255,255,255,0.86);
      border: 1px solid var(--lumi-border-subtle);
    }

    .tx-title-row {
      display: flex;
      align-items: center;
      gap: 0.45rem;
    }

    .type-chip {
      font-size: 0.68rem;
      font-weight: 700;
      padding: 0.14rem 0.48rem;
      border-radius: 999px;
      background: var(--lumi-danger-bg);
      color: var(--lumi-danger);
    }

    .type-chip.inc-chip {
      background: var(--lumi-mint);
      color: var(--lumi-mint-dark);
    }

    .tx-meta {
      font-size: 0.82rem;
      color: var(--lumi-text-secondary);
      margin-top: 0.2rem;
    }

    .tx-right {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .amt {
      font-weight: 700;
    }

    .icon-btn {
      border: none;
      background: var(--lumi-lavender);
      color: var(--lumi-periwinkle-dark);
      border-radius: 8px;
      padding: 0.35rem 0.65rem;
      font-size: 0.8rem;
      font-weight: 700;
      cursor: pointer;
    }

    .icon-btn.del {
      background: var(--lumi-danger-bg);
      color: var(--lumi-danger);
    }

    .pager {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.75rem;
      margin-top: 1rem;
      padding-top: 0.85rem;
      border-top: 1px solid var(--lumi-border-subtle);
    }

    .page-info {
      font-size: 0.86rem;
      font-weight: 600;
      color: var(--lumi-text-secondary);
    }
  `]
})
export class TransactionsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly txService = inject(TransactionService);
  private readonly toast = inject(RewardFeedbackService);

  readonly todayIso = getLocalTodayIso(this.auth.currentUser()?.timezone);
  readonly filterMonth = signal(this.todayIso.slice(0, 7));
  readonly filterType = signal<TransactionType | ''>('');
  readonly filterCategory = signal('');
  readonly selectedFormType = signal('EXPENSE');

  readonly page = signal(0);
  readonly totalPages = signal(0);

  readonly categories = signal<CategoryDto[]>([]);
  readonly transactions = signal<TransactionDto[]>([]);
  readonly summary = signal<MonthlyCashFlowDto | null>(null);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly editingId = signal<string | null>(null);
  readonly errorMsg = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    type: ['EXPENSE' as TransactionType, Validators.required],
    amount: [0, [Validators.required, Validators.min(0.01)]],
    categoryId: ['', Validators.required],
    transactionDate: [this.todayIso, Validators.required],
    description: ['']
  });

  readonly filteredFormCategories = computed(() =>
    this.categories().filter(
      (c) => c.transactionType === this.selectedFormType()
    )
  );

  readonly filteredHistoryCategories = computed(() => {
    const t = this.filterType();

    return t
      ? this.categories().filter((c) => c.transactionType === t)
      : this.categories();
  });

  ngOnInit(): void {
    this.txService.getCategories().subscribe((cats) => {
      this.categories.set(cats);
      this.pickDefaultCategory();
    });

    this.reload();
  }

  setType(t: TransactionType): void {
    this.selectedFormType.set(t);
    this.form.controls.type.setValue(t);
    this.pickDefaultCategory();
  }

  private pickDefaultCategory(): void {
    const first = this.filteredFormCategories()[0];

    if (first) {
      this.form.controls.categoryId.setValue(first.id);
    }
  }

  reload(): void {
    this.loading.set(true);

    this.txService
      .getSummary(this.filterMonth())
      .subscribe((s) => this.summary.set(s));

    this.txService.getTransactions({
      month: this.filterMonth(),
      type: this.filterType(),
      categoryId: this.filterCategory() || undefined,
      page: this.page(),
      size: 15
    }).subscribe({
      next: (res) => {
        this.transactions.set(res.items);
        this.totalPages.set(res.totalPages);
        this.loading.set(false);
      },
      error: () => {
        this.errorMsg.set('Failed to load transactions.');
        this.loading.set(false);
      }
    });
  }

  onMonthChange(e: Event): void {
    this.filterMonth.set((e.target as HTMLInputElement).value);
    this.page.set(0);
    this.reload();
  }

  onTypeChange(e: Event): void {
    const nextType = (e.target as HTMLSelectElement).value as TransactionType | '';

    this.filterType.set(nextType);

    const curCat = this.categories().find(
      (c) => c.id === this.filterCategory()
    );

    if (nextType && curCat && curCat.transactionType !== nextType) {
      this.filterCategory.set('');
    }

    this.page.set(0);
    this.reload();
  }

  onCategoryChange(e: Event): void {
    this.filterCategory.set((e.target as HTMLSelectElement).value);
    this.page.set(0);
    this.reload();
  }

  goPage(p: number): void {
    this.page.set(p);
    this.reload();
  }

  save(): void {
    if (this.form.invalid) {
      return;
    }

    this.saving.set(true);
    this.errorMsg.set(null);

    const val = this.form.getRawValue();
    const isEdit = !!this.editingId();

    const req$ = isEdit
      ? this.txService.update(this.editingId()!, val)
      : this.txService.create(val);

    req$.subscribe({
      next: () => {
        this.saving.set(false);

        this.toast.show({
          title: isEdit ? 'Entry updated!' : 'INR entry logged!',
          tone: 'info'
        });

        this.cancelEdit();
        this.reload();
      },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);

        this.errorMsg.set(
          (err.error as ApiErrorResponse)?.message ?? 'Could not save entry.'
        );
      }
    });
  }

  startEdit(tx: TransactionDto): void {
    this.editingId.set(tx.id);
    this.selectedFormType.set(tx.type);

    this.form.patchValue({
      type: tx.type,
      amount: tx.amount,
      categoryId: tx.categoryId,
      transactionDate: tx.transactionDate,
      description: tx.description ?? ''
    });
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.selectedFormType.set('EXPENSE');

    this.form.reset({
      type: 'EXPENSE',
      amount: 0,
      categoryId: '',
      transactionDate: this.todayIso,
      description: ''
    });

    this.pickDefaultCategory();
  }

  remove(id: string): void {
    this.txService.softDelete(id).subscribe(() => {
      this.toast.show({
        title: 'Entry removed from totals',
        tone: 'info'
      });

      this.reload();
    });
  }
}