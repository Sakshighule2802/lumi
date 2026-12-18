import { environment } from '../environments/environment';
import { Routes } from '@angular/router';
import { authGuard, guestGuard, onboardingPageGuard, onboardingRequiredGuard } from './core/guards/auth.guard';
import { AppShellComponent } from './layout/app-shell.component';
import { WelcomeComponent } from './features/welcome/welcome.component';
import { LoginComponent } from './features/auth/login.component';
import { RegisterComponent } from './features/auth/register.component';
import { OnboardingComponent } from './features/onboarding/onboarding.component';
import { DashboardHomeComponent } from './features/dashboard/dashboard-home.component';
import { TransactionsComponent } from './features/transactions/transactions.component';
import { BudgetsSavingsComponent } from './features/budgets-savings/budgets-savings.component';
import { GrowthGardenComponent } from './features/growth/growth-garden.component';
import { AdventureWorldComponent } from './features/adventure/adventure-world.component';
import { CompanionProfileComponent } from './features/companion/companion-profile.component';
import { DesignSystemPreviewComponent } from './features/dev-preview/design-system-preview.component';
import { NotFoundComponent } from './features/not-found/not-found.component';

export const routes: Routes = [
  { path: '', component: WelcomeComponent, canActivate: [guestGuard] },
  { path: 'login', component: LoginComponent, canActivate: [guestGuard] },
  { path: 'register', component: RegisterComponent, canActivate: [guestGuard] },
  ...(environment.enableDesignPreview ? [{ path: 'design-preview', component: DesignSystemPreviewComponent }] : []),
  { path: 'onboarding', component: OnboardingComponent, canActivate: [authGuard, onboardingPageGuard] },
  {
    path: '',
    component: AppShellComponent,
    canActivate: [authGuard, onboardingRequiredGuard],
    children: [
      { path: 'dashboard', component: DashboardHomeComponent },
      { path: 'transactions', component: TransactionsComponent },
      { path: 'budgets-savings', component: BudgetsSavingsComponent },
      { path: 'growth', component: GrowthGardenComponent },
      { path: 'adventure', component: AdventureWorldComponent },
      { path: 'companion', component: CompanionProfileComponent }
    ]
  },
  { path: '**', component: NotFoundComponent }
];