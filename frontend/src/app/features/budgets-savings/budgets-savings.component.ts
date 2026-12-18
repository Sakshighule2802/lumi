import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

import { BudgetSavingsService } from '../../core/services/budget-savings.service';
import { TransactionService } from '../../core/services/transaction.service';
import { RewardFeedbackService } from '../../core/services/reward-feedback.service';

import {
  BudgetDto,
  SavingsGoalDto
} from '../../core/models/budget-savings.models';

import { CategoryDto } from '../../core/models/transaction.models';
import { ApiErrorResponse } from '../../core/models/api.models';

import { LumiGlassCardComponent } from '../../shared/components/lumi-glass-card.component';
import { LumiProgressBarComponent } from '../../shared/components/lumi-progress-bar.component';
import { LumiGardenPlantComponent } from '../../shared/components/lumi-garden-plant.component';
import { LumiEmptyStateComponent } from '../../shared/components/lumi-empty-state.component';
import { LumiLoaderComponent } from '../../shared/components/lumi-loader.component';


@Component({
  selector: 'lumi-budgets-savings',
  standalone: true,

  imports: [
    CommonModule,
    DecimalPipe,
    ReactiveFormsModule,
    LumiGlassCardComponent,
    LumiProgressBarComponent,
    LumiGardenPlantComponent,
    LumiEmptyStateComponent,
    LumiLoaderComponent
  ],

  templateUrl: './budgets-savings.component.html',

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

    .two-col {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(310px, 1fr));
      gap: 1.25rem;
      align-items: start;
    }

    .mini-form {
      margin-bottom: 1.25rem;
      padding-bottom: 1.1rem;
      border-bottom: 1px solid var(--lumi-border-subtle);
    }

    .row-two {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.65rem;
    }

    .stack {
      display: flex;
      flex-direction: column;
      gap: 0.8rem;
    }

    .item-card {
      padding: 0.9rem 1rem;
      border-radius: var(--lumi-radius-md);
      background: rgba(255, 255, 255, 0.85);
      border: 1px solid var(--lumi-border-subtle);
    }

    .item-card.over {
      border-color: var(--lumi-danger);
      background: rgba(255, 233, 238, 0.55);
    }

    .item-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .muted {
      font-size: 0.8rem;
      color: var(--lumi-text-secondary);
      margin: 0.25rem 0 0.5rem;
    }

    .nums {
      display: flex;
      justify-content: space-between;
      font-size: 0.86rem;
      margin: 0.45rem 0;
    }

    .neg {
      color: var(--lumi-danger);
    }

    .del-btn {
      border: none;
      background: transparent;
      color: var(--lumi-danger);
      cursor: pointer;
      font-size: 0.82rem;
      font-weight: 700;
    }

    .goal-row {
      display: flex;
      align-items: center;
      gap: 0.85rem;
    }

    .goal-body {
      flex: 1;
      min-width: 0;
    }

    .quick-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
      margin-top: 0.65rem;
    }

    .chip {
      padding: 0.32rem 0.68rem;
      border-radius: 999px;
      border: 1px solid var(--lumi-border-subtle);
      background: var(--lumi-mint-50);
      color: var(--lumi-mint-dark);
      font-size: 0.78rem;
      font-weight: 700;
      cursor: pointer;
    }

    .contrib-row {
      display: flex;
      gap: 0.5rem;
      margin-top: 0.55rem;
    }

    .contrib-row input {
      flex: 1;
      padding: 0.45rem 0.65rem;
      border-radius: 8px;
      border: 1px solid var(--lumi-border-subtle);
    }

  `]
})


export class BudgetsSavingsComponent implements OnInit {

  private readonly fb = inject(FormBuilder);
  private readonly bsService = inject(BudgetSavingsService);
  private readonly txService = inject(TransactionService);
  private readonly toast = inject(RewardFeedbackService);


  // ==========================================================
  // SIGNALS
  // ==========================================================

  readonly categories = signal<CategoryDto[]>([]);
  readonly budgets = signal<BudgetDto[]>([]);
  readonly goals = signal<SavingsGoalDto[]>([]);

  readonly loading = signal(true);
  readonly err = signal<string | null>(null);

  readonly expenseCategories = computed(() =>
    this.categories().filter(
      (c) => c.transactionType === 'EXPENSE'
    )
  );


  // ==========================================================
  // BUDGET FORM
  // ==========================================================

  readonly budgetForm = this.fb.nonNullable.group({

    categoryId: [
      '',
      Validators.required
    ],

    periodStart: [
      new Date().toISOString().slice(0, 8) + '01',
      Validators.required
    ],

    periodEnd: [
      new Date().toISOString().slice(0, 10),
      Validators.required
    ],

    limitAmount: [
      1000,
      [
        Validators.required,
        Validators.min(0.01)
      ]
    ]

  });


  // ==========================================================
  // SAVINGS GOAL FORM
  // ==========================================================

  readonly goalForm = this.fb.nonNullable.group({

    title: [
      '',
      [
        Validators.required,
        Validators.maxLength(80)
      ]
    ],

    targetAmount: [
      5000,
      [
        Validators.required,
        Validators.min(0.01)
      ]
    ],

    targetDate: ['']

  });


  // ==========================================================
  // INITIALIZATION
  // ==========================================================

  ngOnInit(): void {

    this.txService.getCategories().subscribe({

      next: (cats) => {

        this.categories.set(cats);

        const firstExp = cats.find(
          (c) => c.transactionType === 'EXPENSE'
        );

        if (firstExp) {
          this.budgetForm.controls.categoryId.setValue(firstExp.id);
        }

      },

      error: () => {
        this.err.set('Failed to load expense categories.');
      }

    });

    this.reload();

  }


  // ==========================================================
  // PROGRESS CALCULATIONS
  // ==========================================================

  budgetPercent(b: BudgetDto): number {

    return b.limitAmount > 0
      ? Math.round((b.spentAmount / b.limitAmount) * 100)
      : 0;

  }


  goalPercent(g: SavingsGoalDto): number {

    return g.targetAmount > 0
      ? Math.round((g.savedAmount / g.targetAmount) * 100)
      : 0;

  }


  // ==========================================================
  // RELOAD BUDGETS AND SAVINGS GOALS
  // ==========================================================

  reload(): void {

    this.loading.set(true);

    this.bsService.getBudgets().subscribe({

      next: (b) => {
        this.budgets.set(b);
      },

      error: () => {
        this.err.set('Failed to load budgets.');
      }

    });


    this.bsService.getGoals().subscribe({

      next: (g) => {
        this.goals.set(g);
        this.loading.set(false);
      },

      error: () => {
        this.err.set('Failed to load budgets & goals.');
        this.loading.set(false);
      }

    });

  }


  // ==========================================================
  // CREATE BUDGET
  // ==========================================================

  addBudget(): void {

    if (this.budgetForm.invalid) {
      return;
    }

    this.err.set(null);

    this.bsService.createBudget(
      this.budgetForm.getRawValue()
    ).subscribe({

      next: () => {

        this.toast.show({
          title: 'Category budget created!',
          tone: 'info'
        });

        this.reload();

      },

      error: (e: HttpErrorResponse) => {

        this.err.set(
          (e.error as ApiErrorResponse)?.message
          ?? 'Could not create budget.'
        );

      }

    });

  }


  // ==========================================================
  // ARCHIVE BUDGET
  // ==========================================================

  archiveBudget(id: string): void {

    this.bsService.archiveBudget(id).subscribe({

      next: () => {
        this.reload();
      },

      error: (e: HttpErrorResponse) => {

        this.err.set(
          (e.error as ApiErrorResponse)?.message
          ?? 'Could not remove budget.'
        );

      }

    });

  }


  // ==========================================================
  // CREATE SAVINGS GOAL
  // ==========================================================

  addGoal(): void {

    if (this.goalForm.invalid) {
      return;
    }

    this.err.set(null);

    const v = this.goalForm.getRawValue();

    this.bsService.createGoal({

      title: v.title,
      targetAmount: v.targetAmount,
      targetDate: v.targetDate || null

    }).subscribe({

      next: () => {

        this.goalForm.reset({

          title: '',
          targetAmount: 5000,
          targetDate: ''

        });

        this.toast.show({

          title: 'Savings goal planted!',
          tone: 'xp'

        });

        this.reload();

      },

      error: (e: HttpErrorResponse) => {

        this.err.set(
          (e.error as ApiErrorResponse)?.message
          ?? 'Could not create goal.'
        );

      }

    });

  }


  // ==========================================================
  // CUSTOM CONTRIBUTION
  // ==========================================================

  contribute(
    goalId: string,
    input: HTMLInputElement
  ): void {

    const val = Number(input.value);

    if (!val || val <= 0) {
      return;
    }

    this.contributeAmount(
      goalId,
      val,
      () => {
        input.value = '';
      }
    );

  }


  // ==========================================================
  // QUICK CONTRIBUTION CHIPS
  // ==========================================================

  contributeAmount(
    goalId: string,
    amount: number,
    onDone?: () => void
  ): void {

    this.err.set(null);

    this.bsService.contribute(
      goalId,
      { amount }
    ).subscribe({

      next: (updated) => {

        if (onDone) {
          onDone();
        }

        this.toast.show({

          title: updated.status === 'COMPLETED'
            ? 'Goal Reached!'
            : `Added ₹${amount} to savings!`,

          tone: 'xp'

        });

        this.reload();

      },

      error: (e: HttpErrorResponse) => {

        this.err.set(
          (e.error as ApiErrorResponse)?.message
          ?? 'Contribution rejected.'
        );

      }

    });

  }

}