import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, catchError, map, of, tap } from 'rxjs';
import { AuthResponse, LoginRequest, RegisterRequest, UserSummary } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly accessTokenSignal = signal<string | null>(null);
  private readonly currentUserSignal = signal<UserSummary | null>(null);
  private readonly initializedSignal = signal<boolean>(false);

  readonly currentUser = this.currentUserSignal.asReadonly();
  readonly isAuthenticated = computed(() => this.accessTokenSignal() !== null && this.currentUserSignal() !== null);

  getAccessToken(): string | null { return this.accessTokenSignal(); }
  updateCurrentUser(user: UserSummary): void { this.currentUserSignal.set(user); }

  initializeSession(): Observable<boolean> {
    if (this.initializedSignal()) return of(this.isAuthenticated());
    return this.http.post<AuthResponse>('/api/v1/auth/refresh', {}, { withCredentials: true }).pipe(
      tap((res) => { this.accessTokenSignal.set(res.accessToken); this.currentUserSignal.set(res.user); }),
      map(() => true),
      catchError(() => { this.accessTokenSignal.set(null); this.currentUserSignal.set(null); return of(false); }),
      tap(() => this.initializedSignal.set(true))
    );
  }

  register(payload: RegisterRequest): Observable<UserSummary> {
    return this.http.post<UserSummary>('/api/v1/auth/register', payload);
  }

  login(payload: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>('/api/v1/auth/login', payload, { withCredentials: true }).pipe(
      tap((res) => { this.accessTokenSignal.set(res.accessToken); this.currentUserSignal.set(res.user); this.initializedSignal.set(true); })
    );
  }

  logout(): void {
    this.http.post<void>('/api/v1/auth/logout', {}, { withCredentials: true }).pipe(catchError(() => of(void 0))).subscribe(() => {
      this.accessTokenSignal.set(null);
      this.currentUserSignal.set(null);
      this.router.navigate(['/login']);
    });
  }
}