export type UserRole = 'USER' | 'ADMIN';
export type MascotSpecies = 'PUPPY' | 'KITTY' | 'TEDDY' | 'PANDA';

export interface UserSummary {
  id: string;
  displayName: string;
  email: string;
  role: UserRole;
  timezone: string;
  onboardingCompleted: boolean;
}

export interface CompanionDto {
  id: string;
  species: MascotSpecies;
  displayName: string;
}

export interface UserProfileResponse {
  user: UserSummary;
  currency: string;
  companion: CompanionDto | null;
}

export interface OnboardingRequest {
  displayName: string;
  timezone: string;
  mascotSpecies: MascotSpecies;
  mascotName: string;
}

export interface UpdateCompanionRequest {
  species: MascotSpecies;
  displayName: string;
}

export interface UpdateProfileRequest {
  displayName: string;
  timezone: string;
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