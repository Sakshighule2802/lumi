import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { LumiRewardToastComponent } from '../shared/components/lumi-reward-toast.component';

@Component({
  selector: 'lumi-app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LumiRewardToastComponent],
  template: `
    <div class="shell">
      <aside
        class="sidebar"
        [class.open]="mobileMenuOpen()"
        aria-label="Primary Navigation">

        <div class="brand">
          <span class="logo-orb" aria-hidden="true">âœ¦</span>
          <div>
            <strong>LUMI</strong>
            <small>Your Little Universe</small>
          </div>
        </div>

        <nav class="nav-list">
          <a
            routerLink="/dashboard"
            routerLinkActive="active"
            (click)="mobileMenuOpen.set(false)">
            Companion & Profile</a>
        </nav>

        <div class="sidebar-footer">
          @if (authService.currentUser(); as user) {
            <div class="user-pill">
              <div class="user-name">{{ user.displayName }}</div>
              <div class="user-tz">{{ user.timezone }} â€¢ INR (â‚¹)</div>
            </div>
          }

          <button
            type="button"
            class="lumi-btn lumi-btn-secondary logout-btn"
            (click)="authService.logout()">
            Log out
          </button>
        </div>
      </aside>

      <div class="main-area">
        <header class="topbar">
          <button
            type="button"
            class="menu-toggle"
            [attr.aria-expanded]="mobileMenuOpen()"
            aria-label="Toggle navigation menu"
            (click)="mobileMenuOpen.set(!mobileMenuOpen())">
            â˜° Menu
          </button>
          <span class="topbar-title">LUMI</span>
        </header>

        <main class="content-container">
          <router-outlet />
          <lumi-reward-toast />
        </main>
      </div>
    </div>
  `,
  styles: [`
    .shell {
      display: flex;
      min-height: 100vh;
    }

    .sidebar {
      width: 260px;
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 1.5rem 1.15rem;
      background: rgba(255, 255, 255, 0.72);
      backdrop-filter: blur(16px);
      border-right: 1px solid var(--lumi-glass-border);
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 2rem;
    }

    .brand strong {
      display: block;
      font-size: 1.25rem;
      letter-spacing: 0.04em;
    }

    .brand small {
      color: var(--lumi-text-secondary);
      font-size: 0.8rem;
    }

    .logo-orb {
      width: 2.5rem;
      height: 2.5rem;
      border-radius: 14px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, var(--lumi-periwinkle), var(--lumi-sky));
      color: #fff;
      font-size: 1.2rem;
    }

    .nav-list {
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
      flex: 1;
    }

    .nav-list a {
      padding: 0.75rem 1rem;
      border-radius: var(--lumi-radius-md);
      text-decoration: none;
      color: var(--lumi-text-secondary);
      font-weight: 600;
    }

    .nav-list a.active {
      background: var(--lumi-periwinkle);
      color: #ffffff;
    }

    .nav-list a:hover:not(.active) {
      background: rgba(108, 114, 247, 0.1);
      color: var(--lumi-text-primary);
    }

    .sidebar-footer {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      padding-top: 1rem;
      border-top: 1px solid rgba(108, 114, 247, 0.15);
    }

    .user-pill {
      padding: 0.65rem 0.8rem;
      border-radius: var(--lumi-radius-sm);
      background: rgba(238, 240, 255, 0.8);
    }

    .user-name {
      font-weight: 700;
      font-size: 0.92rem;
    }

    .user-tz {
      font-size: 0.78rem;
      color: var(--lumi-text-secondary);
    }

    .logout-btn {
      width: 100%;
    }

    .main-area {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
    }

    .topbar {
      display: none;
      align-items: center;
      justify-content: space-between;
      padding: 0.85rem 1.25rem;
      background: rgba(255, 255, 255, 0.82);
      border-bottom: 1px solid var(--lumi-glass-border);
    }

    .menu-toggle {
      background: var(--lumi-lavender);
      border: 1px solid rgba(108, 114, 247, 0.25);
      border-radius: var(--lumi-radius-sm);
      padding: 0.45rem 0.8rem;
      font-weight: 600;
      cursor: pointer;
    }

    .content-container {
      width: 100%;
      max-width: 1160px;
      margin: 0 auto;
      padding: 1.75rem 1.5rem;
    }

    @media (max-width: 900px) {
      .topbar {
        display: flex;
      }

      .sidebar {
        position: fixed;
        inset: 0 auto 0 0;
        z-index: 40;
        transform: translateX(-100%);
        transition: transform 0.2s ease;
      }

      .sidebar.open {
        transform: translateX(0);
      }

      .content-container {
        padding: 1.25rem 1rem;
      }
    }
  `]
})
export class AppShellComponent {
  readonly authService = inject(AuthService);
  readonly mobileMenuOpen = signal(false);
}