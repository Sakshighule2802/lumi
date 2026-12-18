import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../core/services/auth.service';
import { ProfileService } from '../../core/services/profile.service';
import { ApiErrorResponse, MascotSpecies } from '../../core/models/api.models';
import { LumiGlassCardComponent } from '../../shared/components/lumi-glass-card.component';
import { LumiMascotAvatarComponent } from '../../shared/components/lumi-mascot-avatar.component';

@Component({
  selector: 'lumi-onboarding',
  standalone: true,
  imports: [ReactiveFormsModule, LumiGlassCardComponent, LumiMascotAvatarComponent],
  template: `
    <div class="onboard-wrap">
      <lumi-glass-card class="onboard-card">
        <span class="step-pill">Welcome to Lumi</span>
        <h1>Choose your companion</h1>
        <p class="subtitle">Switch species anytime later without losing XP or history.</p>
        @if (errorMessage()) { <div class="lumi-alert-error" role="alert">{{ errorMessage() }}</div> }
        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="species-grid">
            @for (item of speciesOptions; track item.value) {
              <button type="button" class="species-card"
                [class.selected]="form.controls.mascotSpecies.value === item.value"
                (click)="form.controls.mascotSpecies.setValue(item.value)">
                <lumi-mascot-avatar [species]="item.value" />
                <strong>{{ item.label }}</strong>
                <small>{{ item.trait }}</small>
              </button>
            }
          </div>
          <div class="lumi-field">
            <label for="mascot-name">Companion name</label>
            <input id="mascot-name" type="text" formControlName="mascotName" placeholder="e.g. Mochi, Luna" />
          </div>
          <div class="row-two">
            <div class="lumi-field">
              <label for="user-name">Your display name</label>
              <input id="user-name" type="text" formControlName="displayName" />
            </div>
            <div class="lumi-field">
              <label for="timezone">Timezone</label>
              <select id="timezone" formControlName="timezone">
                @for (tz of timezones; track tz) { <option [value]="tz">{{ tz }}</option> }
              </select>
            </div>
          </div>
          <div class="currency-note">Currency: <strong>Indian Rupee (INR ₹)</strong></div>
          <button type="submit" class="lumi-btn lumi-btn-primary full-btn" [disabled]="submitting()">
            {{ submitting() ? 'Saving...' : 'Start My Journey' }}
          </button>
        </form>
      </lumi-glass-card>
    </div>
  `,
  styles: [`
    .onboard-wrap { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 1.5rem; }
    .onboard-card { width: 100%; max-width: 660px; }
    .step-pill { display: inline-block; padding: 0.3rem 0.85rem; border-radius: 999px; background: var(--lumi-butter); font-weight: 700; font-size: 0.8rem; margin-bottom: 0.65rem; }
    h1 { margin: 0 0 0.35rem; font-size: 1.7rem; }
    .subtitle { margin: 0 0 1.25rem; color: var(--lumi-text-secondary); }
    .species-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(125px, 1fr)); gap: 0.75rem; margin-bottom: 1.25rem; }
    .species-card { display: flex; flex-direction: column; align-items: center; gap: 0.4rem; padding: 0.9rem 0.5rem; border-radius: var(--lumi-radius-md); border: 2px solid rgba(108,114,247,0.2); background: rgba(255,255,255,0.75); cursor: pointer; }
    .species-card.selected { border-color: var(--lumi-periwinkle); background: rgba(238,240,255,0.95); }
    .species-card small { color: var(--lumi-text-secondary); font-size: 0.78rem; }
    .row-two { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 0.8rem; }
    .currency-note { padding: 0.65rem 0.9rem; border-radius: var(--lumi-radius-sm); background: rgba(184,242,230,0.45); font-size: 0.88rem; margin-bottom: 1.1rem; }
    .full-btn { width: 100%; }
  `]
})
export class OnboardingComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly profileService = inject(ProfileService);
  private readonly router = inject(Router);

  readonly submitting = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly speciesOptions: { value: MascotSpecies; label: string; trait: string }[] = [
    { value: 'PUPPY', label: 'Puppy', trait: 'Loyal & energetic' },
    { value: 'KITTY', label: 'Kitty', trait: 'Curious & clever' },
    { value: 'TEDDY', label: 'Teddy', trait: 'Cozy & steady' },
    { value: 'PANDA', label: 'Panda', trait: 'Calm & mindful' }
  ];
  readonly timezones = ['Asia/Kolkata', 'UTC', 'America/New_York', 'Europe/London', 'Asia/Singapore', 'Australia/Sydney'];

  readonly form = this.fb.nonNullable.group({
    mascotSpecies: ['PUPPY' as MascotSpecies, [Validators.required]],
    mascotName: ['', [Validators.required, Validators.minLength(1), Validators.maxLength(40)]],
    displayName: [this.authService.currentUser()?.displayName ?? '', [Validators.required, Validators.minLength(2), Validators.maxLength(60)]],
    timezone: [this.authService.currentUser()?.timezone ?? 'Asia/Kolkata', [Validators.required]]
  });

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.submitting.set(true);
    this.errorMessage.set(null);
    this.profileService.completeOnboarding(this.form.getRawValue()).subscribe({
      next: () => { this.submitting.set(false); this.router.navigate(['/dashboard']); },
      error: (err: HttpErrorResponse) => {
        this.submitting.set(false);
        this.errorMessage.set((err.error as ApiErrorResponse | undefined)?.message ?? 'Could not complete onboarding.');
      }
    });
  }
}