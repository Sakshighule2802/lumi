export interface BudgetDto {
  id: string;
  categoryId: string;
  categoryName: string;
  periodStart: string;
  periodEnd: string;
  limitAmount: number;
  spentAmount: number;
  remainingAmount: number;
  overspent: boolean;
  currency: string;
}

export interface UpsertBudgetRequest {
  categoryId: string;
  periodStart: string;
  periodEnd: string;
  limitAmount: number;
}

export type SavingsGoalStatus = 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'CANCELLED';

export interface SavingsGoalDto {
  id: string;
  title: string;
  targetAmount: number;
  savedAmount: number;
  remainingAmount: number;
  targetDate: string | null;
  iconTheme: string;
  status: SavingsGoalStatus;
  currency: string;
  createdAt: string;
}

export interface CreateGoalRequest {
  title: string;
  targetAmount: number;
  targetDate?: string | null;
  iconTheme?: string;
}

export interface AddContributionRequest {
  amount: number;
  contributionDate?: string | null;
  note?: string | null;
}