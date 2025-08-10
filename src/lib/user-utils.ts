import { User } from '@ironlogic/shared';

export function isAdmin(user: User | null): boolean {
  return user?.role === 'admin';
}

export function isGymOwner(user: User | null): boolean {
  if (!user || user.role !== 'user') return false;
  
  return user.gymMemberships?.some(membership => 
    membership.role === 'owner' && membership.status === 'active'
  ) ?? false;
}

export function isTrainer(user: User | null): boolean {
  if (!user || user.role !== 'user') return false;
  
  return user.gymMemberships?.some(membership => 
    membership.role === 'trainer' && membership.status === 'active'
  ) ?? false;
}

export function isClient(user: User | null): boolean {
  if (!user || user.role !== 'user') return false;
  
  return user.gymMemberships?.some(membership => 
    membership.role === 'client' && membership.status === 'active'
  ) ?? false;
}

export function getUserRole(user: User | null): 'admin' | 'gymowner' | 'trainer' | 'client' | 'user' | null {
  if (!user) return null;
  
  if (isAdmin(user)) return 'admin';
  if (isGymOwner(user)) return 'gymowner';
  if (isTrainer(user)) return 'trainer';
  if (isClient(user)) return 'client';
  
  return 'user';
}