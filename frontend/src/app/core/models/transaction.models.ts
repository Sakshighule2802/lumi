export type TransactionType = 'INCOME' | 'EXPENSE';

export interface CategoryDto {
  id: string;
  name: string;
  transactionType: TransactionType;
  iconKey: string;
  system: boolean;
}

export interface TransactionDto {
  id: string;
  type: TransactionType;
  amount: number;
  currency: string;
  categoryId: string;
  categoryName: string;
  description: string | null;
  transactionDate: string;
  createdAt: string;
}

export interface UpsertTransactionRequest {
  type: TransactionType;
  amount: number;
  categoryId: string;
  description?: string | null;
  transactionDate: string;
}

export interface TransactionPageResponse {
  items: TransactionDto[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface MonthlyCashFlowDto {
  month: string;
  currency: string;
  totalIncome: number;
  totalExpense: number;
  netCashFlow: number;
}