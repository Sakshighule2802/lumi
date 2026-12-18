import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  CategoryDto,
  MonthlyCashFlowDto,
  TransactionDto,
  TransactionPageResponse,
  TransactionType,
  UpsertTransactionRequest
} from '../models/transaction.models';

@Injectable({ providedIn: 'root' })
export class TransactionService {
  private readonly http = inject(HttpClient);

  getCategories(): Observable<CategoryDto[]> {
    return this.http.get<CategoryDto[]>('/api/v1/categories');
  }

  getTransactions(filters: { month?: string; type?: TransactionType | ''; categoryId?: string; page?: number; size?: number }): Observable<TransactionPageResponse> {
    let params = new HttpParams()
      .set('page', String(filters.page ?? 0))
      .set('size', String(filters.size ?? 20));
    if (filters.month) params = params.set('month', filters.month);
    if (filters.type) params = params.set('type', filters.type);
    if (filters.categoryId) params = params.set('categoryId', filters.categoryId);
    return this.http.get<TransactionPageResponse>('/api/v1/transactions', { params });
  }

  getSummary(month?: string): Observable<MonthlyCashFlowDto> {
    let params = new HttpParams();
    if (month) params = params.set('month', month);
    return this.http.get<MonthlyCashFlowDto>('/api/v1/transactions/summary', { params });
  }

  create(req: UpsertTransactionRequest): Observable<TransactionDto> {
    return this.http.post<TransactionDto>('/api/v1/transactions', req);
  }

  update(id: string, req: UpsertTransactionRequest): Observable<TransactionDto> {
    return this.http.put<TransactionDto>(`/api/v1/transactions/${id}`, req);
  }

  softDelete(id: string): Observable<void> {
    return this.http.delete<void>(`/api/v1/transactions/${id}`);
  }
}