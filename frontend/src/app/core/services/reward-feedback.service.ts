import { Injectable, signal } from '@angular/core';

export interface RewardToastItem {
  id: number;
  title: string;
  subtitle?: string;
  xp?: number;
  coins?: number;
  tone: 'xp' | 'achievement' | 'info';
}

@Injectable({ providedIn: 'root' })
export class RewardFeedbackService {
  private nextId = 1;
  private readonly toastsSignal = signal<RewardToastItem[]>([]);
  readonly toasts = this.toastsSignal.asReadonly();

  show(item: Omit<RewardToastItem, 'id'>): void {
    const id = this.nextId++;
    this.toastsSignal.update((list) => [...list, { ...item, id }]);
    setTimeout(() => this.dismiss(id), 4000);
  }

  dismiss(id: number): void {
    this.toastsSignal.update((list) => list.filter((t) => t.id !== id));
  }
}