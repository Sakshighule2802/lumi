import { Component, inject } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { LumiGlassCardComponent } from '../../shared/components/lumi-glass-card.component';
import { LumiEmptyStateComponent } from '../../shared/components/lumi-empty-state.component';

@Component({
  selector: 'lumi-dashboard-home',
  standalone: true,
  imports: [LumiGlassCardComponent, LumiEmptyStateComponent],
  template: `
    <div class="dash-header">
      <h1>Hello, {{ authService.currentUser()?.displayName }}!</h1>
      <p>
        Welcome to your Lumi workspace. Your financial & habit modules
        will appear here as we build them.
      </p>
    </div>

    <div class="grid">
      <lumi-glass-card>
        <h2>Money Garden</h2>
        <lumi-empty-state
          icon="🌱"
          title="No transactions yet"
          description="Your INR income, expenses, budgets, and savings goals will appear here once added."
        />
      </lumi-glass-card>

      <lumi-glass-card>
        <h2>Growth & Adventure</h2>
        <lumi-empty-state
          icon="✨"
          title="Your journey starts here"
          description="Your habits, goals, and progress will appear here as you grow."
        />
      </lumi-glass-card>
    </div>
  `,
  styles: [`
    .dash-header {
      margin-bottom: 1.5rem;
    }

    .dash-header h1 {
      margin: 0 0 0.35rem;
      font-size: 1.7rem;
    }

    .dash-header p {
      margin: 0;
      color: var(--lumi-text-secondary);
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1.25rem;
    }

    .grid h2 {
      margin: 0 0 1rem;
      font-size: 1.15rem;
    }
  `]
})
export class DashboardHomeComponent {
  readonly authService = inject(AuthService);
}