// Re-export types from shared package
export type {
  User,
  Gym,
  GymMembership,
  Location,
  Client,
  Program,
  Coach,
  WeeklySchedule,
  WeeklyScheduleDay,
  TimeSlot,
  Schedule,
  ScheduleDay
} from '@ironlogic/shared';

// Additional client-specific types can be added here if needed

// API Response Types
export interface SuccessResponse<T> {
  success: true;
  data: T;
  count?: number;
  message?: string;
  meta?: {
    userRole: 'owner' | 'trainer' | 'client';
    gymId: string;
    locationId?: string;
  };
}

export interface ErrorResponse {
  success: false;
  message: string;
}

export type ApiResponse<T> = SuccessResponse<T> | ErrorResponse;