import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { ProfileService } from '../../core/services/profile.service';
import { ApiErrorResponse, MascotSpecies } from '../../core/models/api.models';
import { LumiGlassCardComponent } from '../../shared/components/lumi-glass-card.component';
import { LumiMascotAvatarComponent } from '../../shared/components/lumi-mascot-avatar.component';
import { LumiLoaderComponent } from '../../shared/components/lumi-loader.component';

@Component({
  selector: 'lumi-companion-profile',
  standalone: true,
  imports: [ReactiveFormsModule, LumiGlassCardComponent, LumiMascotAvatarComponent, LumiLoaderComponent],
  template: `
    <div class="page-head"><h1>Companion & Profile</h1><p>Customize anytime without losing XP or history.</p></div>
    @if (loading()) { <lumi-loader label="Loading companion..." /> } @else {
      @if (msg()) { <div class="ok-box">{{ msg() }}</div> }
      @if (err()) { <div class="lumi-alert-error">{{ err() }}</div> }
      <div class="two-col">
        <lumi-glass-card>
          <h2>Your Companion</h2>
          <div class="preview"><lumi-mascot-avatar [species]="cForm.controls.species.value" size="lg" /><div><strong>{{ cForm.controls.displayName.value }}</strong><div>{{ cForm.controls.species.value }}</div></div></div>
          <form [formGroup]="cForm" (ngSubmit)="saveCompanion()">
            <div class="pills">@for (s of speciesList; track s) { <button type="button" class="pill" [class.active]="cForm.controls.species.value === s" (click)="cForm.controls.species.setValue(s)">{{ s }}</button> }</div>
            <div class="lumi-field"><label for="cname">Companion name</label><input id="cname" type="text" formControlName="displayName" /></div>
            <button type="submit" class="lumi-btn lumi-btn-primary">Save Companion</button>
          </form>
        </lumi-glass-card>
        <lumi-glass-card>
          <h2>Account & Timezone</h2>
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
    .page-head { margin-bottom: 1.25rem; } .two-col { display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 1.25rem; }
    .preview { display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem; }
    .pills { display: flex; flex-wrap: wrap; gap: 0.45rem; margin-bottom: 0.9rem; }
    .pill { padding: 0.4rem 0.8rem; border-radius: 999px; border: 1.5px solid rgba(108,114,247,0.25); background: #fff; font-weight: 600; cursor: pointer; }
    .pill.active { background: var(--lumi-periwinkle); color: #fff; }
    .ok-box { background: var(--lumi-mint); color: var(--lumi-mint-dark); padding: 0.7rem 1rem; border-radius: 10px; font-weight: 600; margin-bottom: 1rem; }
  `]
})
export class CompanionProfileComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly profileService = inject(ProfileService);
  readonly loading = signal(true); readonly msg = signal<string | null>(null); readonly err = signal<string | null>(null);
  readonly speciesList: MascotSpecies[] = ['PUPPY', 'KITTY', 'TEDDY', 'PANDA'];
  readonly timezones = ['Asia/Kolkata', 'UTC', 'America/New_York', 'Europe/London', 'Asia/Singapore', 'Australia/Sydney'];
  readonly cForm = this.fb.nonNullable.group({ species: ['PUPPY' as MascotSpecies, Validators.required], displayName: ['', [Validators.required, Validators.maxLength(40)]] });
  readonly pForm = this.fb.nonNullable.group({ displayName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(60)]], timezone: ['Asia/Kolkata', Validators.required] });

  ngOnInit(): void {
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
      next: () => { this.msg.set('Companion updated!'); this.err.set(null); },
      error: (e: HttpErrorResponse) => this.err.set((e.error as ApiErrorResponse)?.message ?? 'Update failed.')
    });
  }
  saveProfile(): void {
    if (this.pForm.invalid) return;
    this.profileService.updateProfile(this.pForm.getRawValue()).subscribe({
      next: () => { this.msg.set('Settings saved!'); this.err.set(null); },
      error: (e: HttpErrorResponse) => this.err.set((e.error as ApiErrorResponse)?.message ?? 'Update failed.')
    });
  }
}