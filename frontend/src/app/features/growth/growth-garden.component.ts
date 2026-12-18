import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';

import { GrowthAdventureService } from '../../core/services/growth-adventure.service';
import { RewardFeedbackService } from '../../core/services/reward-feedback.service';

import {
  HabitDto,
  HabitScheduleType,
  QuestDifficulty,
  QuestInstanceDto
} from '../../core/models/growth-adventure.models';

import { ApiErrorResponse } from '../../core/models/api.models';

import { LumiGlassCardComponent } from '../../shared/components/lumi-glass-card.component';
import { LumiGardenPlantComponent } from '../../shared/components/lumi-garden-plant.component';
import { LumiEmptyStateComponent } from '../../shared/components/lumi-empty-state.component';
import { LumiLoaderComponent } from '../../shared/components/lumi-loader.component';


@Component({
  selector: 'lumi-growth-garden',
  standalone: true,

  imports: [
    ReactiveFormsModule,
    LumiGlassCardComponent,
    LumiGardenPlantComponent,
    LumiEmptyStateComponent,
    LumiLoaderComponent
  ],

  templateUrl: './growth-garden.component.html',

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

    .day-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
      margin-bottom: 1rem;
    }

    .day-pill {
      padding: 0.35rem 0.65rem;
      border-radius: 999px;
      border: 1.5px solid var(--lumi-border-subtle);
      background: #fff;
      font-size: 0.76rem;
      font-weight: 700;
      cursor: pointer;
    }

    .day-pill.on {
      background: var(--lumi-periwinkle);
      color: #fff;
      border-color: var(--lumi-periwinkle);
    }

    .stack {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .item-card {
      padding: 0.9rem 1rem;
      border-radius: var(--lumi-radius-md);
      background: rgba(255, 255, 255, 0.86);
      border: 1px solid var(--lumi-border-subtle);
    }

    .item-card.done {
      background: var(--lumi-mint-50);
      border-color: rgba(19, 121, 101, 0.28);
    }

    .habit-row {
      display: flex;
      align-items: center;
      gap: 0.85rem;
    }

    .habit-body {
      flex: 1;
      min-width: 0;
    }

    .row-top {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 0.45rem;
    }

    .muted {
      font-size: 0.82rem;
      color: var(--lumi-text-secondary);
      margin: 0.3rem 0 0.65rem;
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

  `]
})


export class GrowthGardenComponent implements OnInit {

  private readonly fb = inject(FormBuilder);
  private readonly gaService = inject(GrowthAdventureService);
  private readonly toast = inject(RewardFeedbackService);


  // ==========================================================
  // DAYS AND SIGNALS
  // ==========================================================

  readonly allDays = [
    'MON',
    'TUE',
    'WED',
    'THU',
    'FRI',
    'SAT',
    'SUN'
  ];

  readonly selectedDays = signal<string[]>([
    'MON',
    'TUE',
    'WED',
    'THU',
    'FRI'
  ]);

  readonly habits = signal<HabitDto[]>([]);
  readonly quests = signal<QuestInstanceDto[]>([]);

  readonly loading = signal(true);
  readonly err = signal<string | null>(null);

  readonly activeHabits = computed(() =>
    this.habits().filter((h) => h.active)
  );


  // ==========================================================
  // HABIT FORM
  // ==========================================================

  readonly habitForm = this.fb.nonNullable.group({

    title: [
      '',
      [
        Validators.required,
        Validators.maxLength(80)
      ]
    ],

    scheduleType: [
      'DAILY' as HabitScheduleType,
      Validators.required
    ]

  });


  // ==========================================================
  // QUEST FORM
  // ==========================================================

  readonly questForm = this.fb.nonNullable.group({

    title: [
      '',
      [
        Validators.required,
        Validators.maxLength(100)
      ]
    ],

    description: [
      '',
      [
        Validators.required,
        Validators.maxLength(255)
      ]
    ],

    difficulty: [
      'EASY' as QuestDifficulty,
      Validators.required
    ]

  });


  // ==========================================================
  // INITIALIZATION
  // ==========================================================

  ngOnInit(): void {
    this.reload();
  }


  // ==========================================================
  // WEEKDAY SELECTION
  // ==========================================================

  isDaySelected(day: string): boolean {
    return this.selectedDays().includes(day);
  }


  toggleDay(day: string): void {

    this.selectedDays.update((list) =>
      list.includes(day)
        ? list.filter((d) => d !== day)
        : [...list, day]
    );

  }


  // ==========================================================
  // STREAK PROGRESS
  // ==========================================================

  streakPercent(streak: number): number {
    return Math.min(100, streak * 20);
  }


  // ==========================================================
  // LOAD HABITS AND QUESTS
  // ==========================================================

  reload(): void {

    this.loading.set(true);
    this.err.set(null);

    this.gaService.getHabits().subscribe({

      next: (habits) => {
        this.habits.set(habits);
      },

      error: () => {
        this.err.set('Failed to load habits.');
      }

    });


    this.gaService.getQuests().subscribe({

      next: (quests) => {
        this.quests.set(quests);
        this.loading.set(false);
      },

      error: () => {
        this.err.set('Failed to load habits & quests.');
        this.loading.set(false);
      }

    });

  }


  // ==========================================================
  // CREATE HABIT
  // ==========================================================

  addHabit(): void {

    if (this.habitForm.invalid) {
      return;
    }

    const value = this.habitForm.getRawValue();

    if (
      value.scheduleType === 'WEEKDAYS' &&
      this.selectedDays().length === 0
    ) {
      this.err.set('Select at least one weekday.');
      return;
    }

    this.err.set(null);

    this.gaService.createHabit({

      title: value.title,
      scheduleType: value.scheduleType,

      weekdays: value.scheduleType === 'WEEKDAYS'
        ? this.selectedDays()
        : []

    }).subscribe({

      next: () => {

        this.habitForm.reset({

          title: '',
          scheduleType: 'DAILY'

        });

        this.toast.show({

          title: 'New habit planted!',
          tone: 'info'

        });

        this.reload();

      },

      error: (e: HttpErrorResponse) => {

        this.err.set(
          (e.error as ApiErrorResponse)?.message
          ?? 'Could not create habit.'
        );

      }

    });

  }


  // ==========================================================
  // COMPLETE HABIT
  // ==========================================================

  completeHabit(habit: HabitDto): void {

    this.err.set(null);

    this.gaService.completeHabit(habit.id).subscribe({

      next: (updated) => {

        this.toast.show({

          title: `${habit.title} completed!`,
          subtitle: `${updated.currentStreak}-day streak`,
          tone: 'xp'

        });

        this.reload();

      },

      error: (e: HttpErrorResponse) => {

        this.err.set(
          (e.error as ApiErrorResponse)?.message
          ?? 'Could not complete habit.'
        );

      }

    });

  }


  // ==========================================================
  // ARCHIVE HABIT
  // ==========================================================

  archiveHabit(id: string): void {

    this.err.set(null);

    this.gaService.archiveHabit(id).subscribe({

      next: () => {
        this.reload();
      },

      error: (e: HttpErrorResponse) => {

        this.err.set(
          (e.error as ApiErrorResponse)?.message
          ?? 'Could not archive habit.'
        );

      }

    });

  }


  // ==========================================================
  // CREATE PERSONAL QUEST
  // ==========================================================

  addQuest(): void {

    if (this.questForm.invalid) {
      return;
    }

    this.err.set(null);

    this.gaService.createPersonalQuest(
      this.questForm.getRawValue()
    ).subscribe({

      next: () => {

        this.questForm.reset({

          title: '',
          description: '',
          difficulty: 'EASY'

        });

        this.toast.show({

          title: 'Personal quest added!',
          tone: 'info'

        });

        this.reload();

      },

      error: (e: HttpErrorResponse) => {

        this.err.set(
          (e.error as ApiErrorResponse)?.message
          ?? 'Could not create quest.'
        );

      }

    });

  }


  // ==========================================================
  // COMPLETE QUEST
  // ==========================================================

  completeQuest(quest: QuestInstanceDto): void {

    this.err.set(null);

    this.gaService.completeQuest(
      quest.userQuestId
    ).subscribe({

      next: () => {

        this.toast.show({

          title: 'Quest Completed!',
          subtitle: quest.title,
          xp: quest.rewardXp,
          coins: quest.rewardCoins,
          tone: 'xp'

        });

        this.reload();

      },

      error: (e: HttpErrorResponse) => {

        this.err.set(
          (e.error as ApiErrorResponse)?.message
          ?? 'Quest cannot be completed yet.'
        );

      }

    });

  }

}