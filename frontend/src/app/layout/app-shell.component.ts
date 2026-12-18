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
      <aside class="sidebar" [class.open]="mobileMenuOpen()" aria-label="Primary Navigation">
        <div>
          <div class="brand">
            <span class="logo-orb" aria-hidden="true">✦</span>
            <div>
              <strong>LUMI</strong>
              <small>Your Little Universe</small>
            </div>
          </div>

          <nav class="nav-list">
            <a routerLink="/dashboard" routerLinkActive="active" (click)="mobileMenuOpen.set(false)">Dashboard</a>
            <a routerLink="/transactions" routerLinkActive="active" (click)="mobileMenuOpen.set(false)">Money Garden</a>
            <a routerLink="/budgets-savings" routerLinkActive="active" (click)="mobileMenuOpen.set(false)">Budgets & Goals</a>
            <a routerLink="/growth" routerLinkActive="active" (click)="mobileMenuOpen.set(false)">Growth Garden</a>
            <a routerLink="/adventure" routerLinkActive="active" (click)="mobileMenuOpen.set(false)">Adventure World</a>
            <a routerLink="/companion" routerLinkActive="active" (click)="mobileMenuOpen.set(false)">Companion & Profile</a>
          </nav>
        </div>

        <div class="sidebar-footer">
          @if (authService.currentUser(); as user) {
            <div class="user-pill">
              <div class="user-name">{{ user.displayName }}</div>
              <div class="user-tz">{{ user.timezone }} • INR (₹)</div>
            </div>
          }
          <button type="button" class="lumi-btn lumi-btn-secondary logout-btn" (click)="authService.logout()">Log out</button>
        </div>
      </aside>

      <div class="main-area">
        <header class="topbar">
          <button type="button" class="menu-toggle" [attr.aria-expanded]="mobileMenuOpen()" (click)="mobileMenuOpen.set(!mobileMenuOpen())">☰ Menu</button>
          <span class="topbar-title">LUMI</span>
          <a routerLink="/companion" class="topbar-link">Companion</a>
        </header>

        <main class="content-container">
          <router-outlet />
          <lumi-reward-toast />
        </main>

        <nav class="mobile-bottom-nav" aria-label="Quick Mobile Navigation">
          <a routerLink="/dashboard" routerLinkActive="active">Home</a>
          <a routerLink="/transactions" routerLinkActive="active">Money</a>
          <a routerLink="/budgets-savings" routerLinkActive="active">Goals</a>
          <a routerLink="/growth" routerLinkActive="active">Habits</a>
          <a routerLink="/adventure" routerLinkActive="active">World</a>
        </nav>
      </div>
    </div>
  `,
  styles: [`
    .shell { display: flex; min-height: 100vh; }
    .sidebar { width: 264px; flex-shrink: 0; display: flex; flex-direction: column; justify-content: space-between; padding: 1.5rem 1.15rem; background: rgba(255, 255, 255, 0.78); backdrop-filter: blur(16px); border-right: 1px solid var(--lumi-border-subtle); }
    .brand { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 1.75rem; }
    .brand strong { display: block; font-family: var(--lumi-font-display); font-size: 1.3rem; letter-spacing: 0.03em; }
    .brand small { color: var(--lumi-text-secondary); font-size: 0.78rem; }
    .logo-orb { width: 2.5rem; height: 2.5rem; border-radius: 14px; display: inline-flex; align-items: center; justify-content: center; background: linear-gradient(135deg, var(--lumi-periwinkle), var(--lumi-sky)); color: #fff; font-size: 1.2rem; box-shadow: 0 6px 14px rgba(104,110,245,0.28); }
    .nav-list { display: flex; flex-direction: column; gap: 0.4rem; }
    .nav-list a { padding: 0.72rem 0.95rem; border-radius: var(--lumi-radius-md); text-decoration: none; color: var(--lumi-text-secondary); font-weight: 600; font-size: 0.93rem; transition: all 0.16s ease; }
    .nav-list a.active { background: linear-gradient(135deg, var(--lumi-periwinkle), #7f85ff); color: #ffffff; box-shadow: 0 6px 16px rgba(104,110,245,0.25); }
    .nav-list a:hover:not(.active) { background: rgba(104, 110, 245, 0.1); color: var(--lumi-text-primary); }
    .sidebar-footer { display: flex; flex-direction: column; gap: 0.7rem; padding-top: 1rem; border-top: 1px solid var(--lumi-border-subtle); }
    .user-pill { padding: 0.65rem 0.85rem; border-radius: var(--lumi-radius-sm); background: var(--lumi-lavender-50); border: 1px solid var(--lumi-border-subtle); }
    .user-name { font-weight: 700; font-size: 0.92rem; }
    .user-tz { font-size: 0.76rem; color: var(--lumi-text-secondary); }
    .logout-btn { width: 100%; }
    .main-area { flex: 1; min-width: 0; display: flex; flex-direction: column; }
    .topbar { display: none; align-items: center; justify-content: space-between; padding: 0.8rem 1.15rem; background: rgba(255, 255, 255, 0.86); backdrop-filter: blur(12px); border-bottom: 1px solid var(--lumi-border-subtle); }
    .topbar-title { font-family: var(--lumi-font-display); font-weight: 800; font-size: 1.15rem; }
    .topbar-link { font-size: 0.84rem; font-weight: 700; color: var(--lumi-periwinkle-dark); text-decoration: none; }
    .menu-toggle { background: var(--lumi-lavender); border: 1px solid var(--lumi-border-subtle); border-radius: var(--lumi-radius-sm); padding: 0.45rem 0.8rem; font-weight: 600; cursor: pointer; }
    .content-container { width: 100%; max-width: 1180px; margin: 0 auto; padding: 1.75rem 1.5rem; }
    .mobile-bottom-nav { display: none; }
    @media (max-width: 900px) {
      .topbar { display: flex; }
      .sidebar { position: fixed; inset: 0 auto 0 0; z-index: 50; transform: translateX(-100%); transition: transform 0.2s ease; }
      .sidebar.open { transform: translateX(0); }
      .content-container { padding: 1.25rem 1rem 5.25rem; }
      .mobile-bottom-nav { position: fixed; left: 0; right: 0; bottom: 0; z-index: 40; display: grid; grid-template-columns: repeat(5, 1fr); background: rgba(255, 255, 255, 0.94); backdrop-filter: blur(14px); border-top: 1px solid var(--lumi-border-subtle); padding: 0.45rem 0.25rem; }
      .mobile-bottom-nav a { text-align: center; padding: 0.55rem 0.2rem; font-size: 0.78rem; font-weight: 700; color: var(--lumi-text-secondary); text-decoration: none; border-radius: 10px; }
      .mobile-bottom-nav a.active { color: var(--lumi-periwinkle-dark); background: var(--lumi-lavender); }
    }
  `]
})
export class AppShellComponent {
  readonly authService = inject(AuthService);
  readonly mobileMenuOpen = signal(false);
}