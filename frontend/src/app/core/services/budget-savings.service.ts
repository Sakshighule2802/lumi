import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AddContributionRequest, BudgetDto, CreateGoalRequest, SavingsGoalDto, SavingsGoalStatus, UpsertBudgetRequest } from '../models/budget-savings.models';

@Injectable({ providedIn: 'root' })
export class BudgetSavingsService {
  private readonly http = inject(HttpClient);

  getBudgets(): Observable<BudgetDto[]> { return this.http.get<BudgetDto[]>('/api/v1/budgets'); }
  createBudget(req: UpsertBudgetRequest): Observable<BudgetDto> { return this.http.post<BudgetDto>('/api/v1/budgets', req); }
  updateBudget(id: string, req: UpsertBudgetRequest): Observable<BudgetDto> { return this.http.put<BudgetDto>(`/api/v1/budgets/${id}`, req); }
  archiveBudget(id: string): Observable<void> { return this.http.delete<void>(`/api/v1/budgets/${id}`); }

  getGoals(): Observable<SavingsGoalDto[]> { return this.http.get<SavingsGoalDto[]>('/api/v1/savings-goals'); }
  createGoal(req: CreateGoalRequest): Observable<SavingsGoalDto> { return this.http.post<SavingsGoalDto>('/api/v1/savings-goals', req); }
  contribute(goalId: string, req: AddContributionRequest): Observable<SavingsGoalDto> {
    return this.http.post<SavingsGoalDto>(`/api/v1/savings-goals/${goalId}/contributions`, req);
  }
  updateGoalStatus(goalId: string, status: SavingsGoalStatus): Observable<SavingsGoalDto> {
    return this.http.patch<SavingsGoalDto>(`/api/v1/savings-goals/${goalId}/status`, { status });
  }
}