import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.initializeSession().pipe(map((ok) => (ok ? true : router.createUrlTree(['/login']))));
};

export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.initializeSession().pipe(
    map((ok) => (!ok ? true : router.createUrlTree([auth.currentUser()?.onboardingCompleted ? '/dashboard' : '/onboarding'])))
  );
};

export const onboardingRequiredGuard: CanActivateFn = () => {
  const user = inject(AuthService).currentUser();
  const router = inject(Router);
  if (!user) return router.createUrlTree(['/login']);
  return user.onboardingCompleted ? true : router.createUrlTree(['/onboarding']);
};

export const onboardingPageGuard: CanActivateFn = () => {
  const user = inject(AuthService).currentUser();
  const router = inject(Router);
  if (!user) return router.createUrlTree(['/login']);
  return user.onboardingCompleted ? router.createUrlTree(['/dashboard']) : true;
};