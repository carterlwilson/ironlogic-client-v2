// Auth types for server session system
import { User } from '@ironlogic/shared';

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  data?: User;
  message?: string;
}

// Re-export User from shared for convenience
export type { User } from '@ironlogic/shared';