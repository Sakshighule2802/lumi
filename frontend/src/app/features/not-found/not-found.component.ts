import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LumiGlassCardComponent } from '../../shared/components/lumi-glass-card.component';

@Component({
  selector: 'lumi-not-found',
  standalone: true,
  imports: [RouterLink, LumiGlassCardComponent],
  template: `
    <div class="nf-wrap">
      <lumi-glass-card class="nf-card">
        <h1>404 — Page not found</h1>
        <p>This corner of Lumi hasn't been discovered yet.</p>
        <a routerLink="/dashboard" class="lumi-btn lumi-btn-primary">
          Return Home
        </a>
      </lumi-glass-card>
    </div>
  `,
  styles: [`
    .nf-wrap {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.5rem;
    }

    .nf-card {
      text-align: center;
      max-width: 420px;
      width: 100%;
    }

    h1 {
      margin: 0 0 0.5rem;
    }

    p {
      color: var(--lumi-text-secondary);
      margin: 0 0 1.25rem;
    }
  `]
})
export class NotFoundComponent {}