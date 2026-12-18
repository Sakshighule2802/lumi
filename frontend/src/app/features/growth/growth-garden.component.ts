import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { GrowthAdventureService } from '../../core/services/growth-adventure.service';
import { HabitDto, HabitScheduleType, QuestDifficulty, QuestInstanceDto } from '../../core/models/growth-adventure.models';
import { ApiErrorResponse } from '../../core/models/api.models';
import { LumiGlassCardComponent } from '../../shared/components/lumi-glass-card.component';
import { LumiEmptyStateComponent } from '../../shared/components/lumi-empty-state.component';
import { LumiLoaderComponent } from '../../shared/components/lumi-loader.component';

@Component({
  selector: 'lumi-growth-garden',
  standalone: true,
  imports: [ReactiveFormsModule, LumiGlassCardComponent, LumiEmptyStateComponent, LumiLoaderComponent],
  templateUrl: './growth-garden.component.html',
  styles: [`
    .page-head { margin-bottom: 1.25rem; } .two-col { display: grid; grid-template-columns: repeat(auto-fit, minmax(310px, 1fr)); gap: 1.25rem; align-items: start; }
    .mini-form { margin-bottom: 1.25rem; padding-bottom: 1.1rem; border-bottom: 1px solid rgba(108,114,247,0.15); }
    .row-two { display: grid; grid-template-columns: 1fr 1fr; gap: 0.65rem; }
    .stack { display: flex; flex-direction: column; gap: 0.75rem; }
    .item-card { padding: 0.9rem 1rem; border-radius: 12px; background: rgba(255,255,255,0.72); border: 1px solid rgba(108,114,247,0.18); }
    .item-card.done { opacity: 0.78; background: rgba(184,242,230,0.35); }
    .row-top { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; }
    .muted { font-size: 0.84rem; color: var(--lumi-text-secondary); margin: 0.3rem 0 0.7rem; }
    .streak-pill { padding: 0.2rem 0.65rem; border-radius: 999px; background: var(--lumi-butter); font-size: 0.78rem; font-weight: 700; }
    .reward-pill { padding: 0.2rem 0.65rem; border-radius: 999px; background: var(--lumi-lavender); font-size: 0.78rem; font-weight: 700; }
    .actions { display: flex; gap: 0.5rem; }
  `]
})
export class GrowthGardenComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly gaService = inject(GrowthAdventureService);

  readonly habits = signal<HabitDto[]>([]);
  readonly quests = signal<QuestInstanceDto[]>([]);
  readonly loading = signal(true);
  readonly err = signal<string | null>(null);

  readonly habitForm = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(80)]],
    scheduleType: ['DAILY' as HabitScheduleType, Validators.required]
  });

  readonly questForm = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(100)]],
    description: ['', [Validators.required, Validators.maxLength(255)]],
    difficulty: ['EASY' as QuestDifficulty, Validators.required]
  });

  ngOnInit(): void { this.reload(); }

  reload(): void {
    this.loading.set(true);
    this.gaService.getHabits().subscribe((h) => this.habits.set(h));
    this.gaService.getQuests().subscribe({
      next: (q) => { this.quests.set(q); this.loading.set(false); },
      error: () => { this.err.set('Failed to load habits & quests.'); this.loading.set(false); }
    });
  }

  addHabit(): void {
    if (this.habitForm.invalid) return;
    const v = this.habitForm.getRawValue();
    const weekdays = v.scheduleType === 'WEEKDAYS' ? ['MON', 'TUE', 'WED', 'THU', 'FRI'] : [];
    this.gaService.createHabit({ title: v.title, scheduleType: v.scheduleType, weekdays }).subscribe({
      next: () => { this.habitForm.reset({ title: '', scheduleType: 'DAILY' }); this.reload(); },
      error: (e: HttpErrorResponse) => this.err.set((e.error as ApiErrorResponse)?.message ?? 'Could not create habit.')
    });
  }

  completeHabit(id: string): void {
    this.gaService.completeHabit(id).subscribe({
      next: () => this.reload(),
      error: (e: HttpErrorResponse) => this.err.set((e.error as ApiErrorResponse)?.message ?? 'Could not complete habit.')
    });
  }

  archiveHabit(id: string): void { this.gaService.archiveHabit(id).subscribe(() => this.reload()); }

  addQuest(): void {
    if (this.questForm.invalid) return;
    this.gaService.createPersonalQuest(this.questForm.getRawValue()).subscribe({
      next: () => { this.questForm.reset({ title: '', description: '', difficulty: 'EASY' }); this.reload(); },
      error: (e: HttpErrorResponse) => this.err.set((e.error as ApiErrorResponse)?.message ?? 'Could not create quest.')
    });
  }

  completeQuest(userQuestId: string): void {
    this.gaService.completeQuest(userQuestId).subscribe({
      next: () => this.reload(),
      error: (e: HttpErrorResponse) => this.err.set((e.error as ApiErrorResponse)?.message ?? 'Quest cannot be completed yet.')
    });
  }
}