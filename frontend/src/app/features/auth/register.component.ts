import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../core/services/auth.service';
import { LumiGlassCardComponent } from '../../shared/components/lumi-glass-card.component';
import { ApiErrorResponse } from '../../core/models/api.models';

@Component({
  selector: 'lumi-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LumiGlassCardComponent],
  template: `
    <div class="auth-wrap">
      <lumi-glass-card class="auth-card">
        <h1>Start your universe</h1>
        <p class="subtitle">Create your Lumi account to track money & habits.</p>

        @if (errorMessage()) {
          <div class="lumi-alert-error" role="alert">
            {{ errorMessage() }}
          </div>
        }

        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="lumi-field">
            <label for="reg-name">Your name</label>
            <input
              id="reg-name"
              type="text"
              formControlName="displayName"
              autocomplete="name"
            />

            @if (form.controls.displayName.touched && form.controls.displayName.invalid) {
              <span class="lumi-field-error">
                Name must be between 2 and 60 characters.
              </span>
            }
          </div>

          <div class="lumi-field">
            <label for="reg-email">Email address</label>
            <input
              id="reg-email"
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
            <label for="reg-password">Password</label>
            <input
              id="reg-password"
              type="password"
              formControlName="password"
              autocomplete="new-password"
            />

            @if (form.controls.password.touched && form.controls.password.invalid) {
              <span class="lumi-field-error">
                Use at least 8 characters with 1 letter and 1 number.
              </span>
            }
          </div>

          <button
            type="submit"
            class="lumi-btn lumi-btn-primary full-btn"
            [disabled]="submitting()">
            {{ submitting() ? 'Creating account...' : 'Create Account' }}
          </button>
        </form>

        <p class="switch-link">
          Already have an account?
          <a routerLink="/login">Sign in</a>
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
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly submitting = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    displayName: ['', [
      Validators.required,
      Validators.minLength(2),
      Validators.maxLength(60)
    ]],
    email: ['', [
      Validators.required,
      Validators.email,
      Validators.maxLength(254)
    ]],
    password: ['', [
      Validators.required,
      Validators.minLength(8),
      Validators.maxLength(72),
      Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d).+$/)
    ]]
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.errorMessage.set(null);

    this.authService.register(this.form.getRawValue()).subscribe({
      next: () => {
        this.submitting.set(false);
        this.router.navigate(['/login']);
      },
      error: (err: HttpErrorResponse) => {
        this.submitting.set(false);
        const apiErr = err.error as ApiErrorResponse | undefined;
        this.errorMessage.set(apiErr?.message ?? 'Unable to create account.');
      }
    });
  }
}