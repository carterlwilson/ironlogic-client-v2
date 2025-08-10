// Admin API client functions

import { GymsListResponse, GymDetailsResponse, OwnerUsersResponse } from '@/types/admin';
import { 
  CreateGymRequest, 
  CreateGymResponse,
  UserListItem,
  CreateUserRequest,
  UpdateUserRequest,
  UserSearchParams,
  PaginatedResponse,
  CreateUserResponse,
  UpdateUserResponse
} from '@ironlogic/shared';

const ADMIN_API_BASE = `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3002'}/api`;
const GYMS_API_BASE = `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3002'}/api`;

class AdminApiError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = 'AdminApiError';
  }
}

function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('accessToken');
}

async function adminFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const baseUrl = endpoint.startsWith('/admin') ? ADMIN_API_BASE : GYMS_API_BASE;
  const token = getAccessToken();
  
  const response = await fetch(`${baseUrl}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new AdminApiError('Authentication required', 401);
    }
    if (response.status === 403) {
      throw new AdminApiError('Insufficient permissions - Admin role required', 403);
    }
    throw new AdminApiError(`API Error: ${response.statusText}`, response.status);
  }

  const data = await response.json();
  
  if (!data.success) {
    throw new AdminApiError(data.message || 'API request failed');
  }

  return data;
}

export const adminApi = {
  // Get all gyms with owner info and counts
  async getGyms(): Promise<GymsListResponse> {
    return adminFetch<GymsListResponse>('/admin/gyms');
  },

  // Create new gym
  async createGym(gymData: CreateGymRequest): Promise<CreateGymResponse> {
    return adminFetch<CreateGymResponse>('/gyms', {
      method: 'POST',
      body: JSON.stringify(gymData),
    });
  },

  // Get detailed gym information
  async getGymDetails(gymId: string): Promise<GymDetailsResponse> {
    return adminFetch<GymDetailsResponse>(`/gyms/${gymId}/details`);
  },

  // Get all users with owner role
  async getOwnerUsers(): Promise<OwnerUsersResponse> {
    return adminFetch<OwnerUsersResponse>('/users/owners');
  },

  // Update gym details
  async updateGym(gymId: string, updates: {
    name?: string;
    address?: string;
    phone?: string;
    email?: string;
    description?: string;
  }): Promise<{ success: boolean; message?: string }> {
    return adminFetch(`/gyms/${gymId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  // Assign owner to gym
  async assignGymOwner(gymId: string, ownerId: string): Promise<{ success: boolean; message?: string }> {
    return adminFetch(`/gyms/${gymId}/owner`, {
      method: 'PUT',
      body: JSON.stringify({ ownerId }),
    });
  },

  // User management
  async getUserById(userId: string): Promise<{ success: true; data: UserListItem }> {
    return adminFetch<{ success: true; data: UserListItem }>(`/admin/users/${userId}`);
  },

  async getUsers(params: UserSearchParams = {}): Promise<PaginatedResponse<UserListItem>> {
    const searchParams = new URLSearchParams();
    
    if (params.page) searchParams.append('page', params.page.toString());
    if (params.limit) searchParams.append('limit', params.limit.toString());
    if (params.search) searchParams.append('search', params.search);
    if (params.sortBy) searchParams.append('sortBy', params.sortBy);
    if (params.sortOrder) searchParams.append('sortOrder', params.sortOrder);
    if (params.role) searchParams.append('role', params.role);
    if (params.gymId) searchParams.append('gymId', params.gymId);
    if (params.isActive !== undefined) searchParams.append('isActive', params.isActive.toString());

    const queryString = searchParams.toString();
    const endpoint = `/admin/users${queryString ? `?${queryString}` : ''}`;
    
    return adminFetch<PaginatedResponse<UserListItem>>(endpoint);
  },

  async createUser(userData: CreateUserRequest): Promise<CreateUserResponse> {
    return adminFetch<CreateUserResponse>('/admin/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  async updateUser(userId: string, userData: UpdateUserRequest): Promise<UpdateUserResponse> {
    return adminFetch<UpdateUserResponse>(`/admin/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  },

  async deleteUser(userId: string): Promise<{ success: boolean; message?: string }> {
    return adminFetch(`/admin/users/${userId}`, {
      method: 'DELETE',
    });
  },

  // Get all gyms for dropdowns (simplified)
  async getGymsForDropdown(): Promise<{ success: true; data: Array<{ id: string; name: string }> }> {
    return adminFetch('/admin/gyms').then(response => ({
      success: true,
      data: (response as any).data.map((gym: any) => ({
        id: gym.id,
        name: gym.name
      }))
    }));
  },
};