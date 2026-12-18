import { MascotSpecies } from './api.models';
import { BudgetDto, SavingsGoalDto } from './budget-savings.models';
import { MonthlyCashFlowDto } from './transaction.models';

export type HabitScheduleType = 'DAILY' | 'WEEKDAYS';
export type QuestType = 'DAILY' | 'WEEKLY' | 'PERSONAL';
export type QuestDifficulty = 'EASY' | 'MEDIUM' | 'HARD';
export type CosmeticSlot = 'HAT' | 'OUTFIT' | 'ACCESSORY' | 'BACKGROUND';

export interface HabitDto {
  id: string;
  title: string;
  description: string | null;
  scheduleType: HabitScheduleType;
  weekdays: string[];
  startDate: string;
  reminderTime: string | null;
  active: boolean;
  completedToday: boolean;
  currentStreak: number;
  totalCompletions: number;
}

export interface QuestInstanceDto {
  userQuestId: string;
  questDefinitionId: string;
  title: string;
  description: string;
  questType: QuestType;
  difficulty: QuestDifficulty;
  criteriaType: string;
  rewardXp: number;
  rewardCoins: number;
  periodKey: string;
  status: 'ACTIVE' | 'COMPLETED';
  completedAt: string | null;
  criteriaMet: boolean;
}

export interface RewardSummaryDto {
  totalXp: number;
  coinBalance: number;
  level: number;
  xpIntoCurrentLevel: number;
  xpForNextLevel: number;
}

export interface AchievementDto {
  id: string;
  title: string;
  description: string;
  iconKey: string;
  unlocked: boolean;
  unlockedAt: string | null;
}

export interface CosmeticDto {
  id: string;
  slot: CosmeticSlot;
  name: string;
  speciesCompatibility: string;
  assetKey: string;
  coinCost: number;
  unlocked: boolean;
  equipped: boolean;
}

export interface DashboardSummaryDto {
  companion: { id: string; species: MascotSpecies; displayName: string } | null;
  rewards: RewardSummaryDto;
  cashFlow: MonthlyCashFlowDto;
  budgets: BudgetDto[];
  savingsGoals: SavingsGoalDto[];
  habits: HabitDto[];
  quests: QuestInstanceDto[];
  achievements: AchievementDto[];
}