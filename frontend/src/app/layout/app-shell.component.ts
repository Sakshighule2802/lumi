import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { LumiRewardToastComponent } from '../shared/components/lumi-reward-toast.component';

@Component({
  selector: 'lumi-app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LumiRewardToastComponent],
  template: `
    <div class="shell" [class.collapsed]="sidebarCollapsed()">
      @if (mobileMenuOpen()) {
        <div class="backdrop" (click)="mobileMenuOpen.set(false)" aria-hidden="true"></div>
      }

      <aside class="sidebar" [class.open]="mobileMenuOpen()" aria-label="Primary Navigation">
        <div class="sidebar-top">
          <div class="brand-row">
            <div class="brand">
              <span class="logo-orb" aria-hidden="true">✦</span>
              @if (!sidebarCollapsed()) {
                <div>
                  <strong>LUMI</strong>
                  <small>Your Little Universe</small>
                </div>
              }
            </div>
            <button
              type="button"
              class="collapse-btn"
              [attr.aria-label]="sidebarCollapsed() ? 'Expand sidebar' : 'Collapse sidebar'"
              (click)="sidebarCollapsed.set(!sidebarCollapsed())">
              {{ sidebarCollapsed() ? '›' : '‹' }}
            </button>
          </div>

          <nav class="nav-list">
            <a routerLink="/dashboard" routerLinkActive="active" (click)="mobileMenuOpen.set(false)" title="Dashboard">
              <span class="nav-ico">⌂</span>@if (!sidebarCollapsed()) { <span>Dashboard</span> }
            </a>
            <a routerLink="/transactions" routerLinkActive="active" (click)="mobileMenuOpen.set(false)" title="Money Garden">
              <span class="nav-ico">₹</span>@if (!sidebarCollapsed()) { <span>Money Garden</span> }
            </a>
            <a routerLink="/budgets-savings" routerLinkActive="active" (click)="mobileMenuOpen.set(false)" title="Budgets & Goals">
              <span class="nav-ico">◎</span>@if (!sidebarCollapsed()) { <span>Budgets & Goals</span> }
            </a>
            <a routerLink="/growth" routerLinkActive="active" (click)="mobileMenuOpen.set(false)" title="Growth Garden">
              <span class="nav-ico">✿</span>@if (!sidebarCollapsed()) { <span>Growth Garden</span> }
            </a>
            <a routerLink="/adventure" routerLinkActive="active" (click)="mobileMenuOpen.set(false)" title="Adventure World">
              <span class="nav-ico">★</span>@if (!sidebarCollapsed()) { <span>Adventure World</span> }
            </a>
            <a routerLink="/companion" routerLinkActive="active" (click)="mobileMenuOpen.set(false)" title="Companion & Profile">
              <span class="nav-ico">♥</span>@if (!sidebarCollapsed()) { <span>Companion & Profile</span> }
            </a>
          </nav>
        </div>

        <div class="sidebar-footer">
          @if (authService.currentUser(); as user) {
            @if (!sidebarCollapsed()) {
              <div class="user-pill">
                <div class="user-name">{{ user.displayName }}</div>
                <div class="user-tz">INR (₹) • {{ user.timezone }}</div>
              </div>
            }
          }
          <button type="button" class="lumi-btn lumi-btn-secondary logout-btn" (click)="authService.logout()" title="Log out">
            {{ sidebarCollapsed() ? '⎋' : 'Log out' }}
          </button>
        </div>
      </aside>

      <div class="main-area">
        <header class="topbar">
          <button type="button" class="menu-toggle" [attr.aria-expanded]="mobileMenuOpen()" (click)="mobileMenuOpen.set(!mobileMenuOpen())">☰ Menu</button>
          <span class="topbar-title">LUMI • INR (₹)</span>
          <button type="button" class="menu-toggle" (click)="authService.logout()">Log out</button>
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
    .sidebar {
      position: sticky; top: 0; height: 100vh; width: 244px; flex-shrink: 0;
      display: flex; flex-direction: column; justify-content: space-between;
      padding: 1rem 0.9rem; background: rgba(255, 255, 255, 0.84);
      backdrop-filter: blur(16px); border-right: 1px solid var(--lumi-border-subtle);
      transition: width 0.2s ease, transform 0.2s ease; z-index: 50;
    }
    .shell.collapsed .sidebar { width: 74px; padding: 1rem 0.6rem; }
    .brand-row { display: flex; align-items: center; justify-content: space-between; gap: 0.4rem; margin-bottom: 1.1rem; }
    .brand { display: flex; align-items: center; gap: 0.65rem; min-width: 0; }
    .brand strong { display: block; font-family: var(--lumi-font-display); font-size: 1.18rem; line-height: 1.1; }
    .brand small { color: var(--lumi-text-secondary); font-size: 0.72rem; }
    .logo-orb { width: 2.2rem; height: 2.2rem; flex-shrink: 0; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center; background: linear-gradient(135deg, var(--lumi-periwinkle), var(--lumi-sky)); color: #fff; font-size: 1.05rem; }
    .collapse-btn { border: 1px solid var(--lumi-border-subtle); background: var(--lumi-lavender-50); color: var(--lumi-periwinkle-dark); border-radius: 8px; width: 1.75rem; height: 1.75rem; font-weight: 800; cursor: pointer; flex-shrink: 0; }
    .nav-list { display: flex; flex-direction: column; gap: 0.3rem; }
    .nav-list a { display: flex; align-items: center; gap: 0.65rem; padding: 0.58rem 0.78rem; border-radius: 12px; text-decoration: none; color: var(--lumi-text-secondary); font-weight: 600; font-size: 0.88rem; white-space: nowrap; overflow: hidden; }
    .shell.collapsed .nav-list a { justify-content: center; padding: 0.62rem; }
    .nav-ico { font-size: 1rem; width: 1.2rem; text-align: center; flex-shrink: 0; }
    .nav-list a.active { background: linear-gradient(135deg, var(--lumi-periwinkle), #7f85ff); color: #ffffff; box-shadow: 0 4px 12px rgba(104,110,245,0.24); }
    .nav-list a:hover:not(.active) { background: rgba(104, 110, 245, 0.1); color: var(--lumi-text-primary); }
    .sidebar-footer { display: flex; flex-direction: column; gap: 0.55rem; padding-top: 0.75rem; border-top: 1px solid var(--lumi-border-subtle); }
    .user-pill { padding: 0.5rem 0.7rem; border-radius: 10px; background: var(--lumi-lavender-50); border: 1px solid var(--lumi-border-subtle); }
    .user-name { font-weight: 700; font-size: 0.85rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .user-tz { font-size: 0.72rem; color: var(--lumi-text-secondary); }
    .logout-btn { width: 100%; padding: 0.55rem 0.75rem; font-size: 0.85rem; }
    .main-area { flex: 1; min-width: 0; display: flex; flex-direction: column; }
    .topbar { display: none; align-items: center; justify-content: space-between; padding: 0.65rem 1rem; background: rgba(255, 255, 255, 0.9); backdrop-filter: blur(12px); border-bottom: 1px solid var(--lumi-border-subtle); position: sticky; top: 0; z-index: 30; }
    .topbar-title { font-family: var(--lumi-font-display); font-weight: 800; font-size: 1rem; }
    .menu-toggle { background: var(--lumi-lavender); border: 1px solid var(--lumi-border-subtle); border-radius: 8px; padding: 0.38rem 0.7rem; font-size: 0.82rem; font-weight: 700; cursor: pointer; }
    .content-container { width: 100%; max-width: 1220px; margin: 0 auto; padding: 1.2rem 1.4rem; }
    .backdrop { display: none; }
    .mobile-bottom-nav { display: none; }
    @media (max-width: 900px) {
      .topbar { display: flex; }
      .collapse-btn { display: none; }
      .backdrop { display: block; position: fixed; inset: 0; background: rgba(28, 32, 56, 0.32); z-index: 45; }
      .sidebar { position: fixed; inset: 0 auto 0 0; width: 244px !important; transform: translateX(-100%); }
      .sidebar.open { transform: translateX(0); }
      .content-container { padding: 1rem 0.9rem 5rem; }
      .mobile-bottom-nav { position: fixed; left: 0; right: 0; bottom: 0; z-index: 40; display: grid; grid-template-columns: repeat(5, 1fr); background: rgba(255, 255, 255, 0.95); backdrop-filter: blur(14px); border-top: 1px solid var(--lumi-border-subtle); padding: 0.4rem 0.25rem; }
      .mobile-bottom-nav a { text-align: center; padding: 0.5rem 0.2rem; font-size: 0.76rem; font-weight: 700; color: var(--lumi-text-secondary); text-decoration: none; border-radius: 10px; }
      .mobile-bottom-nav a.active { color: var(--lumi-periwinkle-dark); background: var(--lumi-lavender); }
    }
  `]
})
export class AppShellComponent {
  readonly authService = inject(AuthService);
  readonly mobileMenuOpen = signal(false);
  readonly sidebarCollapsed = signal(false);
}