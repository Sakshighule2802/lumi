import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { TransactionService } from '../../core/services/transaction.service';
import { CategoryDto, MonthlyCashFlowDto, TransactionDto, TransactionType } from '../../core/models/transaction.models';
import { ApiErrorResponse } from '../../core/models/api.models';
import { LumiGlassCardComponent } from '../../shared/components/lumi-glass-card.component';
import { LumiEmptyStateComponent } from '../../shared/components/lumi-empty-state.component';
import { LumiLoaderComponent } from '../../shared/components/lumi-loader.component';

@Component({
  selector: 'lumi-transactions',
  standalone: true,
  imports: [CommonModule, DecimalPipe, ReactiveFormsModule, LumiGlassCardComponent, LumiEmptyStateComponent, LumiLoaderComponent],
  templateUrl: './transactions.component.html',
  styles: [`
    .page-head { margin-bottom: 1.25rem; } .summary-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 1.25rem; }
    .kpi-label { font-size: 0.85rem; color: var(--lumi-text-secondary); font-weight: 600; }
    .kpi-val { font-size: 1.55rem; font-weight: 700; margin-top: 0.3rem; }
    .income { color: #157f6b; } .expense { color: #d94862; }
    .layout-grid { display: grid; grid-template-columns: minmax(280px, 340px) 1fr; gap: 1.25rem; align-items: start; }
    @media (max-width: 820px) { .layout-grid { grid-template-columns: 1fr; } }
    .type-toggle { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; margin-bottom: 1rem; }
    .type-toggle button { padding: 0.55rem; border-radius: 10px; border: 1.5px solid rgba(108,114,247,0.25); background: #fff; font-weight: 600; cursor: pointer; }
    .type-toggle button.active { background: var(--lumi-periwinkle); color: #fff; }
    .btn-row { display: flex; gap: 0.6rem; }
    .list-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.75rem; margin-bottom: 1rem; }
    .filters { display: flex; gap: 0.5rem; }
    .filters input, .filters select { padding: 0.45rem 0.65rem; border-radius: 8px; border: 1px solid rgba(108,114,247,0.25); }
    .tx-list { display: flex; flex-direction: column; gap: 0.65rem; }
    .tx-row { display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 0.9rem; border-radius: 12px; background: rgba(255,255,255,0.65); }
    .tx-meta { font-size: 0.82rem; color: var(--lumi-text-secondary); margin-top: 0.2rem; }
    .tx-right { display: flex; align-items: center; gap: 0.55rem; }
    .amt { font-weight: 700; }
    .icon-btn { border: none; background: var(--lumi-lavender); border-radius: 8px; padding: 0.35rem 0.55rem; cursor: pointer; }
    .icon-btn.del { background: var(--lumi-danger-bg); color: var(--lumi-danger); }
  `]
})
export class TransactionsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly txService = inject(TransactionService);

  readonly todayIso = new Date().toISOString().slice(0, 10);
  readonly filterMonth = signal(this.todayIso.slice(0, 7));
  readonly filterType = signal<TransactionType | ''>('');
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
    this.categories().filter((c) => c.transactionType === this.form.controls.type.value)
  );

  ngOnInit(): void {
    this.txService.getCategories().subscribe((cats) => {
      this.categories.set(cats);
      this.pickDefaultCategory();
    });
    this.reload();
  }

  setType(t: TransactionType): void {
    this.form.controls.type.setValue(t);
    this.pickDefaultCategory();
  }

  private pickDefaultCategory(): void {
    const first = this.filteredFormCategories()[0];
    if (first) this.form.controls.categoryId.setValue(first.id);
  }

  reload(): void {
    this.loading.set(true);
    this.txService.getSummary(this.filterMonth()).subscribe((s) => this.summary.set(s));
    this.txService.getTransactions({ month: this.filterMonth(), type: this.filterType() }).subscribe({
      next: (res) => { this.transactions.set(res.items); this.loading.set(false); },
      error: () => { this.errorMsg.set('Failed to load transactions.'); this.loading.set(false); }
    });
  }

  onMonthChange(e: Event): void { this.filterMonth.set((e.target as HTMLInputElement).value); this.reload(); }
  onTypeChange(e: Event): void { this.filterType.set((e.target as HTMLSelectElement).value as TransactionType | ''); this.reload(); }

  save(): void {
    if (this.form.invalid) return;
    this.saving.set(true);
    this.errorMsg.set(null);
    const val = this.form.getRawValue();
    const req$ = this.editingId() ? this.txService.update(this.editingId()!, val) : this.txService.create(val);
    req$.subscribe({
      next: () => { this.saving.set(false); this.cancelEdit(); this.reload(); },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        this.errorMsg.set((err.error as ApiErrorResponse)?.message ?? 'Could not save entry.');
      }
    });
  }

  startEdit(tx: TransactionDto): void {
    this.editingId.set(tx.id);
    this.form.patchValue({ type: tx.type, amount: tx.amount, categoryId: tx.categoryId, transactionDate: tx.transactionDate, description: tx.description ?? '' });
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.form.reset({ type: 'EXPENSE', amount: 0, categoryId: '', transactionDate: this.todayIso, description: '' });
    this.pickDefaultCategory();
  }

  remove(id: string): void {
    this.txService.softDelete(id).subscribe(() => this.reload());
  }
}