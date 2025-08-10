import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "./client";
import { useAppStore } from "@/lib/store/app-store";

// Auth hooks
export function useCurrentUser() {
  return useQuery({
    queryKey: ["user", "current"],
    queryFn: () => apiClient.getCurrentUser(),
  });
}

export function useMyGyms() {
  return useQuery({
    queryKey: ["user", "gyms"],
    queryFn: () => apiClient.getMyGyms(),
  });
}

export function useSelectGym() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (gymId: string) => apiClient.selectGym(gymId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user"] });
    },
  });
}

// Gym hooks
export function useGym(gymId: string) {
  return useQuery({
    queryKey: ["gym", gymId],
    queryFn: () => apiClient.getGym(gymId),
    enabled: !!gymId,
  });
}

export function useGymMembers(gymId: string) {
  return useQuery({
    queryKey: ["gym", gymId, "members"],
    queryFn: () => apiClient.getGymMembers(gymId),
    enabled: !!gymId,
  });
}

// Location hooks
export function useGymLocations(gymId: string) {
  return useQuery({
    queryKey: ["gym", gymId, "locations"],
    queryFn: () => apiClient.getGymLocations(gymId),
    enabled: !!gymId,
  });
}

export function useCreateLocation(gymId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (locationData: any) => apiClient.createLocation(gymId, locationData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "locations"] });
    },
  });
}

export function useUpdateLocation(gymId: string, locationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (locationData: any) => apiClient.updateLocation(gymId, locationId, locationData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "locations"] });
    },
  });
}

export function useDeleteLocation(gymId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (locationId: string) => apiClient.deleteLocation(gymId, locationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "locations"] });
    },
  });
}

// Activity Group hooks
export function useActivityGroups() {
  return useQuery({
    queryKey: ["activity-groups"],
    queryFn: () => apiClient.getActivityGroups(),
  });
}

export function useCreateActivityGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (groupData: any) => apiClient.createActivityGroup(groupData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activity-groups"] });
      queryClient.invalidateQueries({ queryKey: ["activity-templates"] });
    },
  });
}

export function useUpdateActivityGroup(groupId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (groupData: any) => apiClient.updateActivityGroup(groupId, groupData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activity-groups"] });
      queryClient.invalidateQueries({ queryKey: ["activity-templates"] });
    },
  });
}

export function useDeleteActivityGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (groupId: string) => apiClient.deleteActivityGroup(groupId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activity-groups"] });
      queryClient.invalidateQueries({ queryKey: ["activity-templates"] });
    },
  });
}

// Activity Template hooks
export function useActivityTemplates() {
  return useQuery({
    queryKey: ["activity-templates"],
    queryFn: () => apiClient.getActivityTemplates(),
  });
}

export function useActivityTemplatesByGroup(groupId: string) {
  return useQuery({
    queryKey: ["activity-templates", "group", groupId],
    queryFn: () => apiClient.getActivityTemplatesByGroup(groupId),
    enabled: !!groupId,
  });
}

export function useCreateActivityTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (templateData: any) => apiClient.createActivityTemplate(templateData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activity-templates"] });
      queryClient.invalidateQueries({ queryKey: ["activity-groups"] });
    },
  });
}

export function useUpdateActivityTemplate(templateId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (templateData: any) => apiClient.updateActivityTemplate(templateId, templateData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activity-templates"] });
      queryClient.invalidateQueries({ queryKey: ["activity-groups"] });
    },
  });
}

export function useDeleteActivityTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (templateId: string) => apiClient.deleteActivityTemplate(templateId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activity-templates"] });
      queryClient.invalidateQueries({ queryKey: ["activity-groups"] });
    },
  });
}

// Client hooks
export function useGymClients(gymId: string) {
  return useQuery({
    queryKey: ["gym", gymId, "clients"],
    queryFn: () => apiClient.getGymClients(gymId),
    enabled: !!gymId,
  });
}

export function useClient(gymId: string, clientId: string) {
  return useQuery({
    queryKey: ["gym", gymId, "clients", clientId],
    queryFn: () => apiClient.getClient(gymId, clientId),
    enabled: !!gymId && !!clientId,
  });
}

export function useCreateClient(gymId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (clientData: any) => apiClient.createClient(gymId, clientData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "clients"] });
    },
  });
}

export function useUpdateClient(gymId: string, clientId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (clientData: any) => apiClient.updateClient(gymId, clientId, clientData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "clients"] });
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "clients", clientId] });
    },
  });
}

export function useDeleteClient(gymId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (clientId: string) => apiClient.deleteClient(gymId, clientId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "clients"] });
    },
  });
}

// Client Progression hooks
export function useClientProgress(gymId: string, clientId: string) {
  return useQuery({
    queryKey: ["gym", gymId, "clients", clientId, "progress"],
    queryFn: () => apiClient.getClientProgress(gymId, clientId),
    enabled: !!gymId && !!clientId,
  });
}

export function useAdvanceClientProgress(gymId: string, clientId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (progressData: { blocks?: number; weeks?: number }) => 
      apiClient.advanceClientProgress(gymId, clientId, progressData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "clients"] });
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "clients", clientId] });
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "clients", clientId, "progress"] });
    },
  });
}

export function useResetClientProgress(gymId: string, clientId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (progressData: { block?: number; week?: number }) => 
      apiClient.resetClientProgress(gymId, clientId, progressData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "clients"] });
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "clients", clientId] });
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "clients", clientId, "progress"] });
    },
  });
}

export function useBulkAdvanceClients(gymId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (progressData: { blocks?: number; weeks?: number }) => 
      apiClient.bulkAdvanceClients(gymId, progressData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "clients"] });
    },
  });
}

// Client Benchmark hooks
export function useClientBenchmarks(gymId: string, clientId: string) {
  return useQuery({
    queryKey: ["gym", gymId, "clients", clientId, "benchmarks"],
    queryFn: () => apiClient.getClientBenchmarks(gymId, clientId),
    enabled: !!gymId && !!clientId,
  });
}

export function useCreateClientBenchmark(gymId: string, clientId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (benchmarkData: any) => apiClient.createClientBenchmark(gymId, clientId, benchmarkData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "clients", clientId, "benchmarks"] });
    },
  });
}

export function useUpdateClientBenchmark(gymId: string, clientId: string, benchmarkId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (benchmarkData: any) => apiClient.updateClientBenchmark(gymId, clientId, benchmarkId, benchmarkData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "clients", clientId, "benchmarks"] });
    },
  });
}

export function useDeleteClientBenchmark(gymId: string, clientId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (benchmarkId: string) => apiClient.deleteClientBenchmark(gymId, clientId, benchmarkId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "clients", clientId, "benchmarks"] });
    },
  });
}

// Benchmark Template hooks
export function useBenchmarkTemplates() {
  return useQuery({
    queryKey: ["benchmark-templates"],
    queryFn: () => apiClient.getBenchmarkTemplates(),
  });
}

export function useBenchmarkTemplatesByType(type: string) {
  return useQuery({
    queryKey: ["benchmark-templates", "type", type],
    queryFn: () => apiClient.getBenchmarkTemplatesByType(type),
    enabled: !!type,
  });
}

// Program hooks
export function useGymPrograms(gymId: string, isTemplate?: boolean) {
  return useQuery({
    queryKey: ["gym", gymId, "programs", { isTemplate }],
    queryFn: () => apiClient.getGymPrograms(gymId, isTemplate),
    enabled: !!gymId,
  });
}

export function useCreateProgram(gymId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (programData: any) => apiClient.createProgram(gymId, programData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "programs"] });
    },
  });
}

export function useAssignProgram(gymId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ templateId, clientId }: { templateId: string; clientId: string }) =>
      apiClient.assignProgram(gymId, templateId, clientId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "programs"] });
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "clients"] });
    },
  });
}

// Schedule hooks
export function useLocationSchedules(gymId: string, locationId: string, params?: { isTemplate?: boolean }) {
  return useQuery({
    queryKey: ["gym", gymId, "locations", locationId, "schedules", params?.isTemplate?.toString() || 'all'],
    queryFn: () => apiClient.getLocationSchedules(gymId, locationId, params),
    enabled: !!gymId && !!locationId,
  });
}

export function useCreateSchedule(gymId: string, locationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (scheduleData: any) => apiClient.createSchedule(gymId, locationId, scheduleData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "locations", locationId, "schedules"] });
    },
  });
}

export function useEnrollInClass(gymId: string, locationId: string, scheduleId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (enrollmentData: any) => 
      apiClient.enrollInClass(gymId, locationId, scheduleId, enrollmentData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "locations", locationId, "schedules"] });
    },
  });
}

export function useUnenrollFromClass(gymId: string, locationId: string, scheduleId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (enrollmentData: any) => 
      apiClient.unenrollFromClass(gymId, locationId, scheduleId, enrollmentData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "locations", locationId, "schedules"] });
    },
  });
}

export function useSelfEnrollInClass(gymId: string, locationId: string, scheduleId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (enrollmentData: any) => 
      apiClient.selfEnrollInClass(gymId, locationId, scheduleId, enrollmentData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "locations", locationId, "schedules"] });
    },
  });
}

export function useSelfUnenrollFromClass(gymId: string, locationId: string, scheduleId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (enrollmentData: any) => 
      apiClient.selfUnenrollFromClass(gymId, locationId, scheduleId, enrollmentData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "locations", locationId, "schedules"] });
    },
  });
}

export function useSchedule(gymId: string, locationId: string, scheduleId: string) {
  return useQuery({
    queryKey: ["gym", gymId, "locations", locationId, "schedules", scheduleId],
    queryFn: () => apiClient.getSchedule(gymId, locationId, scheduleId),
    enabled: !!gymId && !!locationId && !!scheduleId,
  });
}

export function useUpdateSchedule(gymId: string, locationId: string, scheduleId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (scheduleData: any) => 
      apiClient.updateSchedule(gymId, locationId, scheduleId, scheduleData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "locations", locationId, "schedules"] });
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "locations", locationId, "schedules", scheduleId] });
    },
  });
}

export function useDeleteSchedule(gymId: string, locationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (scheduleId: string) => 
      apiClient.deleteSchedule(gymId, locationId, scheduleId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "locations", locationId, "schedules"] });
    },
  });
}

export function useCreateActiveFromTemplate(gymId: string, locationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (templateData: any) => 
      apiClient.createActiveScheduleFromTemplate(gymId, locationId, templateData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "locations", locationId, "schedules"] });
    },
  });
}

export function useRolloverSchedule(gymId: string, locationId: string, scheduleId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (rolloverData: any = {}) => 
      apiClient.rolloverSchedule(gymId, locationId, scheduleId, rolloverData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "locations", locationId, "schedules"] });
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "locations", locationId, "schedules", scheduleId] });
    },
  });
}

// Coach-based enrollment hooks
export function useEnrollInCoachSchedule(gymId: string, coachId: string, scheduleId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (enrollmentData: any) => 
      apiClient.enrollInCoachSchedule(gymId, coachId, scheduleId, enrollmentData),
    onSuccess: () => {
      // Invalidate all coach schedules queries for this gym to refresh the UI immediately
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "coaches"] });
      // Also invalidate any specific schedule queries
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "coaches", coachId, "schedules"] });
    },
  });
}

export function useUnenrollFromCoachSchedule(gymId: string, coachId: string, scheduleId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (enrollmentData: any) => 
      apiClient.unenrollFromCoachSchedule(gymId, coachId, scheduleId, enrollmentData),
    onSuccess: () => {
      // Invalidate all coach schedules queries for this gym to refresh the UI immediately
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "coaches"] });
      // Also invalidate any specific schedule queries
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "coaches", coachId, "schedules"] });
    },
  });
}

// Workout hooks
export function useCurrentWorkout(gymId: string, clientId: string) {
  return useQuery({
    queryKey: ["gym", gymId, "clients", clientId, "current-workout"],
    queryFn: () => apiClient.getCurrentWorkout(gymId, clientId),
    enabled: !!gymId && !!clientId,
  });
}

export function useCreateWorkoutSession(gymId: string, clientId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (sessionData: any) => 
      apiClient.createWorkoutSession(gymId, clientId, sessionData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "clients", clientId, "current-workout"] });
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "clients", clientId, "workout-sessions"] });
    },
  });
}

export function useCompleteSet(gymId: string, clientId: string, sessionId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (setData: { activityId: string; setNumber: number }) => 
      apiClient.completeSet(gymId, clientId, sessionId, setData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "clients", clientId, "current-workout"] });
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "clients", clientId, "workout-sessions", sessionId] });
    },
  });
}

export function useWorkoutSession(gymId: string, clientId: string, sessionId: string) {
  return useQuery({
    queryKey: ["gym", gymId, "clients", clientId, "workout-sessions", sessionId],
    queryFn: () => apiClient.getWorkoutSession(gymId, clientId, sessionId),
    enabled: !!gymId && !!clientId && !!sessionId,
  });
}

export function useEndWorkoutSession(gymId: string, clientId: string, sessionId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => apiClient.endWorkoutSession(gymId, clientId, sessionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "clients", clientId, "current-workout"] });
      queryClient.invalidateQueries({ queryKey: ["gym", gymId, "clients", clientId, "workout-sessions"] });
    },
  });
}