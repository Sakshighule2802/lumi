import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { CompanionDto, OnboardingRequest, UpdateCompanionRequest, UpdateProfileRequest, UserProfileResponse } from '../models/api.models';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly http = inject(HttpClient);
  private readonly authService = inject(AuthService);
  private readonly profileSignal = signal<UserProfileResponse | null>(null);
  readonly profile = this.profileSignal.asReadonly();

  loadProfile(): Observable<UserProfileResponse> {
    return this.http.get<UserProfileResponse>('/api/v1/users/me').pipe(
      tap((res) => { this.profileSignal.set(res); this.authService.updateCurrentUser(res.user); })
    );
  }

  completeOnboarding(payload: OnboardingRequest): Observable<UserProfileResponse> {
    return this.http.post<UserProfileResponse>('/api/v1/users/me/onboarding', payload).pipe(
      tap((res) => { this.profileSignal.set(res); this.authService.updateCurrentUser(res.user); })
    );
  }

  updateProfile(payload: UpdateProfileRequest): Observable<UserProfileResponse> {
    return this.http.patch<UserProfileResponse>('/api/v1/users/me', payload).pipe(
      tap((res) => { this.profileSignal.set(res); this.authService.updateCurrentUser(res.user); })
    );
  }

  updateCompanion(payload: UpdateCompanionRequest): Observable<CompanionDto> {
    return this.http.patch<CompanionDto>('/api/v1/companion', payload).pipe(
      tap((companion) => {
        const cur = this.profileSignal();
        if (cur) this.profileSignal.set({ ...cur, companion });
      })
    );
  }
}