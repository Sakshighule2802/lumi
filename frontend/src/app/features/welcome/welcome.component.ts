import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LumiGlassCardComponent } from '../../shared/components/lumi-glass-card.component';

@Component({
  selector: 'lumi-welcome',
  standalone: true,
  imports: [RouterLink, LumiGlassCardComponent],
  template: `
    <div class="welcome-wrap">
      <lumi-glass-card class="hero-card">
        <span class="pill">
          Money Garden • Growth Garden • Adventure World
        </span>

        <h1>Your money. Your growth. Your little universe.</h1>

        <p>
          Plan your INR budgets, nurture daily habits, and level up your fantasy companion
          in a calm, playful space built just for you.
        </p>

        <div class="actions">
          <a routerLink="/register" class="lumi-btn lumi-btn-primary">
            Create Free Account
          </a>

          <a routerLink="/login" class="lumi-btn lumi-btn-secondary">
            Sign In
          </a>
        </div>
      </lumi-glass-card>
    </div>
  `,
  styles: [`
    .welcome-wrap {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.5rem;
    }

    .hero-card {
      max-width: 620px;
      width: 100%;
      text-align: center;
    }

    .pill {
      display: inline-block;
      padding: 0.35rem 0.9rem;
      border-radius: 999px;
      background: var(--lumi-mint);
      color: var(--lumi-mint-dark);
      font-weight: 700;
      font-size: 0.8rem;
      margin-bottom: 1rem;
    }

    h1 {
      font-size: clamp(1.75rem, 4vw, 2.45rem);
      margin: 0 0 0.85rem;
      line-height: 1.2;
    }

    p {
      color: var(--lumi-text-secondary);
      font-size: 1.02rem;
      line-height: 1.6;
      margin: 0 auto 1.75rem;
      max-width: 48ch;
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.85rem;
      justify-content: center;
    }
  `]
})
export class WelcomeComponent {}