import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../core/services/auth.service';
import { LumiGlassCardComponent } from '../../shared/components/lumi-glass-card.component';
import { ApiErrorResponse } from '../../core/models/api.models';

function passwordsMatchValidator(group: AbstractControl): ValidationErrors | null {
  const pw = group.get('password')?.value;
  const confirm = group.get('confirmPassword')?.value;
  if (!confirm) return null;
  return pw === confirm ? null : { passwordMismatch: true };
}

@Component({
  selector: 'lumi-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LumiGlassCardComponent],
  template: `
    <div class="auth-wrap">
      <lumi-glass-card variant="lavender" class="auth-card">
        <a routerLink="/" class="back-link">← Back to Lumi</a>
        <h1>Start your universe</h1>
        <p class="subtitle">Create your Lumi account to track money & habits.</p>
        @if (errorMessage()) { <div class="lumi-alert-error" role="alert">{{ errorMessage() }}</div> }
        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="lumi-field">
            <label for="reg-name">Your name</label>
            <input id="reg-name" type="text" formControlName="displayName" autocomplete="name" />
            @if (form.controls.displayName.touched && form.controls.displayName.invalid) {
              <span class="lumi-field-error">Name must be between 2 and 60 characters.</span>
            }
          </div>
          <div class="lumi-field">
            <label for="reg-email">Email address</label>
            <input id="reg-email" type="email" formControlName="email" autocomplete="email" />
            @if (form.controls.email.touched && form.controls.email.invalid) {
              <span class="lumi-field-error">Please enter a valid email address.</span>
            }
          </div>
          <div class="lumi-field">
            <label for="reg-password">Password</label>
            <div class="pw-row">
              <input id="reg-password" [type]="showPw() ? 'text' : 'password'" formControlName="password" autocomplete="new-password" />
              <button type="button" class="toggle-pw" (click)="showPw.set(!showPw())">{{ showPw() ? 'Hide' : 'Show' }}</button>
            </div>
            @if (form.controls.password.touched && form.controls.password.invalid) {
              <span class="lumi-field-error">Use at least 8 characters with 1 letter and 1 number.</span>
            }
          </div>
          <div class="lumi-field">
            <label for="reg-confirm">Confirm password</label>
            <input id="reg-confirm" [type]="showPw() ? 'text' : 'password'" formControlName="confirmPassword" autocomplete="new-password" />
            @if (form.controls.confirmPassword.touched && form.controls.confirmPassword.hasError('required')) {
              <span class="lumi-field-error">Please confirm your password.</span>
            } @else if (form.controls.confirmPassword.touched && form.hasError('passwordMismatch')) {
              <span class="lumi-field-error">Passwords do not match.</span>
            }
          </div>
          <button type="submit" class="lumi-btn lumi-btn-primary full-btn" [disabled]="submitting()">
            {{ submitting() ? 'Creating account...' : 'Create Account' }}
          </button>
        </form>
        <p class="switch-link">Already have an account? <a routerLink="/login">Sign in</a></p>
      </lumi-glass-card>
    </div>
  `,
  styles: [`
    .auth-wrap { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 1.5rem; }
    .auth-card { width: 100%; max-width: 440px; }
    .back-link { display: inline-block; font-size: 0.84rem; font-weight: 600; color: var(--lumi-periwinkle-dark); text-decoration: none; margin-bottom: 0.75rem; }
    h1 { margin: 0 0 0.35rem; font-size: 1.7rem; }
    .subtitle { margin: 0 0 1.35rem; color: var(--lumi-text-secondary); }
    .pw-row { display: flex; gap: 0.45rem; }
    .pw-row input { flex: 1; }
    .toggle-pw { padding: 0 0.75rem; border-radius: var(--lumi-radius-sm); border: 1.5px solid rgba(104,110,245,0.22); background: #fff; font-size: 0.82rem; font-weight: 600; cursor: pointer; }
    .full-btn { width: 100%; margin-top: 0.4rem; }
    .switch-link { margin: 1.25rem 0 0; text-align: center; font-size: 0.92rem; color: var(--lumi-text-secondary); }
  `]
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  readonly submitting = signal(false);
  readonly showPw = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    displayName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(60)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72), Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d).+$/)]],
    confirmPassword: ['', [Validators.required]]
  }, { validators: [passwordsMatchValidator] });

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.submitting.set(true);
    this.errorMessage.set(null);
    const { displayName, email, password } = this.form.getRawValue();
    this.authService.register({ displayName, email, password }).subscribe({
      next: () => { this.submitting.set(false); this.router.navigate(['/login']); },
      error: (err: HttpErrorResponse) => {
        this.submitting.set(false);
        this.errorMessage.set((err.error as ApiErrorResponse | undefined)?.message ?? 'Unable to create account.');
      }
    });
  }
}