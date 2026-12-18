import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../core/services/auth.service';
import { LumiGlassCardComponent } from '../../shared/components/lumi-glass-card.component';
import { ApiErrorResponse } from '../../core/models/api.models';

@Component({
  selector: 'lumi-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LumiGlassCardComponent],
  template: `
    <div class="auth-wrap">
      <lumi-glass-card class="auth-card">
        <h1>Welcome back</h1>
        <p class="subtitle">Sign in to enter your Lumi universe.</p>

        @if (errorMessage()) {
          <div class="lumi-alert-error" role="alert">
            {{ errorMessage() }}
          </div>
        }

        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="lumi-field">
            <label for="login-email">Email address</label>
            <input
              id="login-email"
              type="email"
              formControlName="email"
              autocomplete="email"
            />

            @if (form.controls.email.touched && form.controls.email.invalid) {
              <span class="lumi-field-error">
                Please enter a valid email address.
              </span>
            }
          </div>

          <div class="lumi-field">
            <label for="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              formControlName="password"
              autocomplete="current-password"
            />

            @if (form.controls.password.touched && form.controls.password.invalid) {
              <span class="lumi-field-error">
                Password is required.
              </span>
            }
          </div>

          <button
            type="submit"
            class="lumi-btn lumi-btn-primary full-btn"
            [disabled]="submitting()">
            {{ submitting() ? 'Signing in...' : 'Sign In' }}
          </button>
        </form>

        <p class="switch-link">
          New to Lumi?
          <a routerLink="/register">Create an account</a>
        </p>
      </lumi-glass-card>
    </div>
  `,
  styles: [`
    .auth-wrap {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.5rem;
    }

    .auth-card {
      width: 100%;
      max-width: 430px;
    }

    h1 {
      margin: 0 0 0.35rem;
      font-size: 1.65rem;
    }

    .subtitle {
      margin: 0 0 1.4rem;
      color: var(--lumi-text-secondary);
    }

    .full-btn {
      width: 100%;
      margin-top: 0.4rem;
    }

    .switch-link {
      margin: 1.25rem 0 0;
      text-align: center;
      font-size: 0.92rem;
      color: var(--lumi-text-secondary);
    }
  `]
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly submitting = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.errorMessage.set(null);

    this.authService.login(this.form.getRawValue()).subscribe({
      next: (res) => {
        this.submitting.set(false);
        this.router.navigate([res.user.onboardingCompleted ? '/dashboard' : '/onboarding']);
      },
      error: (err: HttpErrorResponse) => {
        this.submitting.set(false);
        const apiErr = err.error as ApiErrorResponse | undefined;
        this.errorMessage.set(
          apiErr?.message ?? 'Unable to sign in. Please check your credentials.'
        );
      }
    });
  }
}