import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  AchievementDto,
  CosmeticDto,
  CosmeticSlot,
  DashboardSummaryDto,
  HabitDto,
  HabitScheduleType,
  QuestDifficulty,
  QuestInstanceDto
} from '../models/growth-adventure.models';

@Injectable({ providedIn: 'root' })
export class GrowthAdventureService {
  private readonly http = inject(HttpClient);

  getDashboard(month?: string): Observable<DashboardSummaryDto> {
    let params = new HttpParams();
    if (month) params = params.set('month', month);
    return this.http.get<DashboardSummaryDto>('/api/v1/dashboard', { params });
  }

  getHabits(): Observable<HabitDto[]> { return this.http.get<HabitDto[]>('/api/v1/habits'); }
  createHabit(req: { title: string; description?: string; scheduleType: HabitScheduleType; weekdays?: string[] }): Observable<HabitDto> {
    return this.http.post<HabitDto>('/api/v1/habits', req);
  }
  completeHabit(id: string): Observable<HabitDto> { return this.http.post<HabitDto>(`/api/v1/habits/${id}/completions`, {}); }
  archiveHabit(id: string): Observable<HabitDto> { return this.http.patch<HabitDto>(`/api/v1/habits/${id}/archive`, {}); }

  getQuests(): Observable<QuestInstanceDto[]> { return this.http.get<QuestInstanceDto[]>('/api/v1/quests'); }
  createPersonalQuest(req: { title: string; description: string; difficulty: QuestDifficulty }): Observable<QuestInstanceDto> {
    return this.http.post<QuestInstanceDto>('/api/v1/quests', req);
  }
  completeQuest(userQuestId: string): Observable<QuestInstanceDto> {
    return this.http.post<QuestInstanceDto>(`/api/v1/quests/${userQuestId}/complete`, {});
  }

  getAchievements(): Observable<AchievementDto[]> { return this.http.get<AchievementDto[]>('/api/v1/achievements'); }
  getCosmetics(): Observable<CosmeticDto[]> { return this.http.get<CosmeticDto[]>('/api/v1/cosmetics'); }
  unlockCosmetic(id: string): Observable<CosmeticDto> { return this.http.post<CosmeticDto>(`/api/v1/cosmetics/${id}/unlock`, {}); }
  equipCosmetic(slot: CosmeticSlot, cosmeticId: string): Observable<void> {
    const params = new HttpParams().set('cosmeticId', cosmeticId);
    return this.http.put<void>(`/api/v1/companion/equipped/${slot}`, {}, { params });
  }
}