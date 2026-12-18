import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { ProfileService } from '../../core/services/profile.service';
import { GrowthAdventureService } from '../../core/services/growth-adventure.service';
import { RewardFeedbackService } from '../../core/services/reward-feedback.service';
import { ApiErrorResponse, MascotSpecies } from '../../core/models/api.models';
import { CosmeticDto } from '../../core/models/growth-adventure.models';
import { SPECIES_META } from '../../shared/components/companion/companion.models';
import { LumiCompanionStageComponent } from '../../shared/components/companion/lumi-companion-stage.component';
import { LumiGlassCardComponent } from '../../shared/components/lumi-glass-card.component';
import { LumiLoaderComponent } from '../../shared/components/lumi-loader.component';

@Component({
  selector: 'lumi-companion-profile',
  standalone: true,
  imports: [ReactiveFormsModule, LumiCompanionStageComponent, LumiGlassCardComponent, LumiLoaderComponent],
  template: `
    <div class="page-head">
      <span class="lumi-pill">Companion & Profile</span>
      <h1>Companion Sanctuary & Account Settings</h1>
      <p>Switch species or rename your companion anytime without losing XP, coins, or history.</p>
    </div>

    @if (loading()) { <lumi-loader label="Loading companion sanctuary..." /> } @else {
      @if (err()) { <div class="lumi-alert-error" role="alert">{{ err() }}</div> }
      <div class="two-col">
        <lumi-glass-card variant="lavender">
          <div class="stage-box">
            <lumi-companion-stage
              [species]="cForm.controls.species.value"
              [displayName]="cForm.controls.displayName.value || SPECIES_META[cForm.controls.species.value].label"
              [cosmetics]="cosmetics()"
              mood="HAPPY"
              size="lg" />
            <span class="lumi-pill lumi-pill-mint">{{ SPECIES_META[cForm.controls.species.value].archetype }}</span>
          </div>

          <form [formGroup]="cForm" (ngSubmit)="saveCompanion()">
            <div class="species-grid">
              @for (s of speciesList; track s) {
                <button type="button" class="sp-card" [class.active]="cForm.controls.species.value === s" (click)="cForm.controls.species.setValue(s)">
                  <strong>{{ SPECIES_META[s].label }}</strong>
                  <small>{{ SPECIES_META[s].archetype }}</small>
                </button>
              }
            </div>
            <div class="lumi-field"><label for="cname">Companion name</label><input id="cname" type="text" formControlName="displayName" /></div>
            <button type="submit" class="lumi-btn lumi-btn-primary">Save Companion</button>
          </form>
        </lumi-glass-card>

        <lumi-glass-card>
          <h2>Account & Timezone</h2>
          <p class="hint">Your timezone controls daily habit streaks and monthly INR report boundaries.</p>
          <form [formGroup]="pForm" (ngSubmit)="saveProfile()">
            <div class="lumi-field"><label for="pname">Display name</label><input id="pname" type="text" formControlName="displayName" /></div>
            <div class="lumi-field"><label for="ptz">Timezone</label><select id="ptz" formControlName="timezone">@for (tz of timezones; track tz) { <option [value]="tz">{{ tz }}</option> }</select></div>
            <div class="lumi-field"><label>Currency</label><input type="text" value="INR (₹)" disabled /></div>
            <button type="submit" class="lumi-btn lumi-btn-primary">Save Settings</button>
          </form>
        </lumi-glass-card>
      </div>
    }
  `,
  styles: [`
    .page-head { margin-bottom: 1.25rem; } .page-head h1 { margin: 0.4rem 0 0.25rem; } .page-head p, .hint { margin: 0 0 1rem; color: var(--lumi-text-secondary); }
    .two-col { display: grid; grid-template-columns: repeat(auto-fit, minmax(310px, 1fr)); gap: 1.25rem; align-items: start; }
    .stage-box { display: flex; flex-direction: column; align-items: center; gap: 0.65rem; margin-bottom: 1.15rem; }
    .species-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.55rem; margin-bottom: 1rem; }
    .sp-card { text-align: left; padding: 0.7rem 0.85rem; border-radius: var(--lumi-radius-md); border: 1.5px solid var(--lumi-border-subtle); background: rgba(255,255,255,0.85); cursor: pointer; }
    .sp-card.active { border-color: var(--lumi-periwinkle); background: var(--lumi-lavender); }
    .sp-card strong { display: block; font-size: 0.92rem; }
    .sp-card small { font-size: 0.76rem; color: var(--lumi-text-secondary); }
  `]
})
export class CompanionProfileComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly profileService = inject(ProfileService);
  private readonly gaService = inject(GrowthAdventureService);
  private readonly toast = inject(RewardFeedbackService);

  readonly SPECIES_META = SPECIES_META;
  readonly loading = signal(true);
  readonly err = signal<string | null>(null);
  readonly cosmetics = signal<CosmeticDto[]>([]);
  readonly speciesList: MascotSpecies[] = ['PANDA', 'PUPPY', 'KITTY', 'TEDDY'];
  readonly timezones = ['Asia/Kolkata', 'UTC', 'America/New_York', 'Europe/London', 'Asia/Singapore', 'Australia/Sydney'];

  readonly cForm = this.fb.nonNullable.group({ species: ['PANDA' as MascotSpecies, Validators.required], displayName: ['', [Validators.required, Validators.maxLength(40)]] });
  readonly pForm = this.fb.nonNullable.group({ displayName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(60)]], timezone: ['Asia/Kolkata', Validators.required] });

  ngOnInit(): void {
    this.gaService.getCosmetics().subscribe((c) => this.cosmetics.set(c));
    this.profileService.loadProfile().subscribe({
      next: (r) => {
        this.pForm.patchValue({ displayName: r.user.displayName, timezone: r.user.timezone });
        if (r.companion) this.cForm.patchValue({ species: r.companion.species, displayName: r.companion.displayName });
        this.loading.set(false);
      },
      error: () => { this.err.set('Failed to load profile.'); this.loading.set(false); }
    });
  }

  saveCompanion(): void {
    if (this.cForm.invalid) return;
    this.profileService.updateCompanion(this.cForm.getRawValue()).subscribe({
      next: () => { this.err.set(null); this.toast.show({ title: 'Companion updated!', subtitle: 'XP, coins & history preserved.', tone: 'xp' }); },
      error: (e: HttpErrorResponse) => this.err.set((e.error as ApiErrorResponse)?.message ?? 'Update failed.')
    });
  }

  saveProfile(): void {
    if (this.pForm.invalid) return;
    this.profileService.updateProfile(this.pForm.getRawValue()).subscribe({
      next: () => { this.err.set(null); this.toast.show({ title: 'Account settings saved!', tone: 'info' }); },
      error: (e: HttpErrorResponse) => this.err.set((e.error as ApiErrorResponse)?.message ?? 'Update failed.')
    });
  }
}