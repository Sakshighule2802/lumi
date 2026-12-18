export type UserRole = 'USER' | 'ADMIN';

export interface UserSummary {
  id: string;
  displayName: string;
  email: string;
  role: UserRole;
  timezone: string;
  onboardingCompleted: boolean;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  expiresInSeconds: number;
  user: UserSummary;
}

export interface RegisterRequest {
  displayName: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface ApiErrorResponse {
  timestamp: string;
  status: number;
  errorCode: string;
  message: string;
  fieldErrors: Record<string, string>;
  path: string;
}