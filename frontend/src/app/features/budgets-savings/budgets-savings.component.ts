import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { BudgetSavingsService } from '../../core/services/budget-savings.service';
import { TransactionService } from '../../core/services/transaction.service';
import { BudgetDto, SavingsGoalDto } from '../../core/models/budget-savings.models';
import { CategoryDto } from '../../core/models/transaction.models';
import { ApiErrorResponse } from '../../core/models/api.models';
import { LumiGlassCardComponent } from '../../shared/components/lumi-glass-card.component';
import { LumiEmptyStateComponent } from '../../shared/components/lumi-empty-state.component';
import { LumiLoaderComponent } from '../../shared/components/lumi-loader.component';

@Component({
  selector: 'lumi-budgets-savings',
  standalone: true,
  imports: [CommonModule, DecimalPipe, ReactiveFormsModule, LumiGlassCardComponent, LumiEmptyStateComponent, LumiLoaderComponent],
  templateUrl: './budgets-savings.component.html',
  styles: [`
    .page-head { margin-bottom: 1.25rem; } .two-col { display: grid; grid-template-columns: repeat(auto-fit, minmax(310px, 1fr)); gap: 1.25rem; align-items: start; }
    .mini-form { margin-bottom: 1.25rem; padding-bottom: 1.1rem; border-bottom: 1px solid rgba(108,114,247,0.15); }
    .row-two { display: grid; grid-template-columns: 1fr 1fr; gap: 0.65rem; }
    .stack { display: flex; flex-direction: column; gap: 0.75rem; }
    .item-card { padding: 0.85rem 1rem; border-radius: 12px; background: rgba(255,255,255,0.7); border: 1px solid rgba(108,114,247,0.18); }
    .item-card.over { border-color: var(--lumi-danger); background: rgba(255,232,237,0.45); }
    .item-top { display: flex; justify-content: space-between; align-items: center; }
    .muted { font-size: 0.8rem; color: var(--lumi-text-secondary); margin: 0.25rem 0 0.5rem; }
    .nums { display: flex; justify-content: space-between; font-size: 0.9rem; margin-top: 0.35rem; }
    .neg { color: var(--lumi-danger); }
    .badge { padding: 0.2rem 0.6rem; border-radius: 999px; background: var(--lumi-lavender); font-size: 0.75rem; font-weight: 700; }
    .del-btn { border: none; background: transparent; color: var(--lumi-danger); cursor: pointer; font-size: 0.82rem; font-weight: 600; }
    .contrib-row { display: flex; gap: 0.5rem; margin-top: 0.65rem; }
    .contrib-row input { flex: 1; padding: 0.45rem 0.65rem; border-radius: 8px; border: 1px solid rgba(108,114,247,0.25); }
  `]
})
export class BudgetsSavingsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly bsService = inject(BudgetSavingsService);
  private readonly txService = inject(TransactionService);

  readonly categories = signal<CategoryDto[]>([]);
  readonly budgets = signal<BudgetDto[]>([]);
  readonly goals = signal<SavingsGoalDto[]>([]);
  readonly loading = signal(true);
  readonly err = signal<string | null>(null);

  readonly expenseCategories = computed(() => this.categories().filter((c) => c.transactionType === 'EXPENSE'));

  readonly budgetForm = this.fb.nonNullable.group({
    categoryId: ['', Validators.required],
    periodStart: [new Date().toISOString().slice(0, 8) + '01', Validators.required],
    periodEnd: [new Date().toISOString().slice(0, 10), Validators.required],
    limitAmount: [1000, [Validators.required, Validators.min(0.01)]]
  });

  readonly goalForm = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(80)]],
    targetAmount: [5000, [Validators.required, Validators.min(0.01)]],
    targetDate: ['']
  });

  ngOnInit(): void {
    this.txService.getCategories().subscribe((cats) => {
      this.categories.set(cats);
      const firstExp = cats.find((c) => c.transactionType === 'EXPENSE');
      if (firstExp) this.budgetForm.controls.categoryId.setValue(firstExp.id);
    });
    this.reload();
  }

  reload(): void {
    this.loading.set(true);
    this.bsService.getBudgets().subscribe((b) => this.budgets.set(b));
    this.bsService.getGoals().subscribe({
      next: (g) => { this.goals.set(g); this.loading.set(false); },
      error: () => { this.err.set('Failed to load budgets & goals.'); this.loading.set(false); }
    });
  }

  addBudget(): void {
    if (this.budgetForm.invalid) return;
    this.err.set(null);
    this.bsService.createBudget(this.budgetForm.getRawValue()).subscribe({
      next: () => this.reload(),
      error: (e: HttpErrorResponse) => this.err.set((e.error as ApiErrorResponse)?.message ?? 'Could not create budget.')
    });
  }

  archiveBudget(id: string): void { this.bsService.archiveBudget(id).subscribe(() => this.reload()); }

  addGoal(): void {
    if (this.goalForm.invalid) return;
    this.err.set(null);
    const v = this.goalForm.getRawValue();
    this.bsService.createGoal({ title: v.title, targetAmount: v.targetAmount, targetDate: v.targetDate || null }).subscribe({
      next: () => { this.goalForm.reset({ title: '', targetAmount: 5000, targetDate: '' }); this.reload(); },
      error: (e: HttpErrorResponse) => this.err.set((e.error as ApiErrorResponse)?.message ?? 'Could not create goal.')
    });
  }

  contribute(goalId: string, input: HTMLInputElement): void {
    const val = Number(input.value);
    if (!val || val <= 0) return;
    this.err.set(null);
    this.bsService.contribute(goalId, { amount: val }).subscribe({
      next: () => { input.value = ''; this.reload(); },
      error: (e: HttpErrorResponse) => this.err.set((e.error as ApiErrorResponse)?.message ?? 'Contribution rejected.')
    });
  }
}