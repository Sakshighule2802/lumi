import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../core/services/auth.service';
import { ProfileService } from '../../core/services/profile.service';
import { ApiErrorResponse, MascotSpecies } from '../../core/models/api.models';
import { LumiGlassCardComponent } from '../../shared/components/lumi-glass-card.component';
import { LumiCompanionStageComponent } from '../../shared/components/companion/lumi-companion-stage.component';
import { SPECIES_META } from '../../shared/components/companion/companion.models';

@Component({
  selector: 'lumi-onboarding',
  standalone: true,
  imports: [ReactiveFormsModule, LumiGlassCardComponent, LumiCompanionStageComponent],
  template: `
    <div class="onboard-wrap">
      <lumi-glass-card variant="lavender" class="onboard-card">
        <div class="onboard-grid">
          <div class="stage-col">
            <span class="lumi-pill lumi-pill-butter">Companion Preview</span>
            <lumi-companion-stage
              [species]="form.controls.mascotSpecies.value"
              [displayName]="form.controls.mascotName.value || SPECIES_META[form.controls.mascotSpecies.value].label"
              mood="HAPPY"
              size="lg" />
            <div class="archetype-tag">{{ SPECIES_META[form.controls.mascotSpecies.value].archetype }}</div>
          </div>

          <div class="form-col">
            <h1>Choose your companion</h1>
            <p class="subtitle">Switch species anytime later without losing XP, coins, or history.</p>
            @if (errorMessage()) { <div class="lumi-alert-error" role="alert">{{ errorMessage() }}</div> }

            <form [formGroup]="form" (ngSubmit)="submit()">
              <div class="species-grid">
                @for (s of speciesList; track s) {
                  <button type="button" class="species-card"
                    [class.selected]="form.controls.mascotSpecies.value === s"
                    (click)="form.controls.mascotSpecies.setValue(s)">
                    <strong>{{ SPECIES_META[s].label }}</strong>
                    <small>{{ SPECIES_META[s].archetype }}</small>
                  </button>
                }
              </div>

              <div class="lumi-field">
                <label for="mascot-name">Companion name</label>
                <input id="mascot-name" type="text" formControlName="mascotName" placeholder="e.g. Mochi, Luna, Pip" />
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
          </div>
        </div>
      </lumi-glass-card>
    </div>
  `,
  styles: [`
    .onboard-wrap { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 1.5rem; }
    .onboard-card { width: 100%; max-width: 900px; }
    .onboard-grid { display: grid; grid-template-columns: 280px 1fr; gap: 2rem; align-items: center; }
    @media (max-width: 780px) { .onboard-grid { grid-template-columns: 1fr; } }
    .stage-col { display: flex; flex-direction: column; align-items: center; gap: 0.75rem; padding: 1rem; border-radius: var(--lumi-radius-lg); background: rgba(255,255,255,0.62); }
    .archetype-tag { font-size: 0.84rem; font-weight: 700; color: var(--lumi-periwinkle-dark); }
    h1 { margin: 0 0 0.35rem; font-size: 1.65rem; }
    .subtitle { margin: 0 0 1.15rem; color: var(--lumi-text-secondary); }
    .species-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.6rem; margin-bottom: 1.1rem; }
    .species-card { text-align: left; padding: 0.75rem 0.9rem; border-radius: var(--lumi-radius-md); border: 1.5px solid rgba(104,110,245,0.22); background: rgba(255,255,255,0.82); cursor: pointer; transition: all 0.16s ease; }
    .species-card.selected { border-color: var(--lumi-periwinkle); background: rgba(236,238,255,0.95); box-shadow: 0 4px 14px rgba(104,110,245,0.16); }
    .species-card strong { display: block; font-size: 0.95rem; }
    .species-card small { color: var(--lumi-text-secondary); font-size: 0.78rem; }
    .row-two { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 0.75rem; }
    .currency-note { padding: 0.65rem 0.9rem; border-radius: var(--lumi-radius-sm); background: rgba(184,242,230,0.48); font-size: 0.88rem; margin-bottom: 1.1rem; }
    .full-btn { width: 100%; }
  `]
})
export class OnboardingComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly profileService = inject(ProfileService);
  private readonly router = inject(Router);

  readonly SPECIES_META = SPECIES_META;
  readonly speciesList: MascotSpecies[] = ['PANDA', 'PUPPY', 'KITTY', 'TEDDY'];
  readonly timezones = ['Asia/Kolkata', 'UTC', 'America/New_York', 'Europe/London', 'Asia/Singapore', 'Australia/Sydney'];
  readonly submitting = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    mascotSpecies: ['PANDA' as MascotSpecies, [Validators.required]],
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