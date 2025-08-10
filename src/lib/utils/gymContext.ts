import type { User } from "@ironlogic/shared";

/**
 * Gets the current gym ID for the user.
 * Priority:
 * 1. Explicitly selected gym (currentGymId)
 * 2. First gym where user is owner
 * 3. First gym where user is trainer
 * 4. First gym (fallback)
 */
export function getCurrentGymId(user: User | undefined | null): string | null {
  if (!user || !user.gymMemberships || user.gymMemberships.length === 0) {
    return null;
  }

  // If user has explicitly selected a gym, use that
  if (user.currentGymId) {
    return user.currentGymId;
  }

  // Find the first gym where user is owner
  const ownerMembership = user.gymMemberships.find(membership => 
    membership.role === 'owner' && membership.status === 'active'
  );
  if (ownerMembership) {
    return ownerMembership.gym.id;
  }

  // Find the first gym where user is trainer
  const trainerMembership = user.gymMemberships.find(membership => 
    membership.role === 'trainer' && membership.status === 'active'
  );
  if (trainerMembership) {
    return trainerMembership.gym.id;
  }

  // Fallback to first active gym
  const firstActiveMembership = user.gymMemberships.find(membership => 
    membership.status === 'active'
  );
  return firstActiveMembership?.gym?.id || null;
}

/**
 * Gets the user's role in the current gym
 */
export function getCurrentGymRole(user: User | undefined | null, gymId?: string): string | null {
  if (!user || !user.gymMemberships || !gymId) {
    return null;
  }

  const membership = user.gymMemberships.find(membership => 
    membership.gym.id === gymId && membership.status === 'active'
  );
  return membership?.role || null;
}