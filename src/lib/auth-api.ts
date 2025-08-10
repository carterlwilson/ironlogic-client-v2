// Auth API client for JWT token system

import { AuthResponse, LoginCredentials } from '@/types/auth';

const AUTH_API_BASE = `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3002'}/api/auth`;

class AuthApiError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = 'AuthApiError';
  }
}

function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('accessToken');
}

function setTokens(accessToken: string, refreshToken: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('accessToken', accessToken);
  localStorage.setItem('refreshToken', refreshToken);
}

function clearTokens(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
}

async function authFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAccessToken();
  
  const response = await fetch(`${AUTH_API_BASE}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new AuthApiError('Authentication required', 401);
    }
    if (response.status === 403) {
      throw new AuthApiError('Access denied', 403);
    }
    throw new AuthApiError(`Auth API Error: ${response.statusText}`, response.status);
  }

  const data = await response.json();
  return data;
}

export const authApi = {
  // Login with credentials
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await authFetch<any>('/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });

    // Store tokens if login successful
    if (response.success && response.tokens) {
      setTokens(response.tokens.accessToken, response.tokens.refreshToken);
    }

    return response;
  },

  // Logout
  async logout(): Promise<{ success: boolean; message?: string }> {
    // Clear tokens on logout
    clearTokens();
    
    // Note: Server-side logout not needed for JWT (stateless)
    return { success: true, message: 'Logged out successfully' };
  },

  // Check current session/user
  async me(): Promise<AuthResponse> {
    return authFetch<AuthResponse>('/me');
  },
};