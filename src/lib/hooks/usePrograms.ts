import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import type { Program } from '@ironlogic/shared';

export const usePrograms = (gymId: string, isTemplate?: boolean) => {
  return useQuery({
    queryKey: ['programs', gymId, isTemplate],
    queryFn: () => apiClient.getGymPrograms(gymId, isTemplate) as Promise<Program[]>,
    enabled: !!gymId,
  });
};

export const useProgram = (gymId: string, programId: string) => {
  return useQuery({
    queryKey: ['programs', gymId, programId],
    queryFn: () => apiClient.getProgram(gymId, programId) as Promise<Program>,
    enabled: !!gymId && !!programId && programId !== 'new',
  });
};

export const useCreateProgram = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ gymId, programData }: { gymId: string; programData: Partial<Program> }) =>
      apiClient.createProgram(gymId, programData),
    onSuccess: (_, { gymId }) => {
      queryClient.invalidateQueries({ queryKey: ['programs', gymId] });
    },
  });
};

export const useUpdateProgram = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ gymId, programId, programData }: { gymId: string; programId: string; programData: Partial<Program> }) =>
      apiClient.updateProgram(gymId, programId, programData),
    onSuccess: (_, { gymId, programId }) => {
      queryClient.invalidateQueries({ queryKey: ['programs', gymId] });
      queryClient.invalidateQueries({ queryKey: ['programs', gymId, programId] });
    },
  });
};

export const useDeleteProgram = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ gymId, programId }: { gymId: string; programId: string }) =>
      apiClient.deleteProgram(gymId, programId),
    onSuccess: (_, { gymId }) => {
      queryClient.invalidateQueries({ queryKey: ['programs', gymId] });
    },
  });
};

export const useAssignProgram = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ gymId, templateId, clientId }: { gymId: string; templateId: string; clientId: string }) =>
      apiClient.assignProgram(gymId, templateId, clientId),
    onSuccess: (_, { gymId }) => {
      queryClient.invalidateQueries({ queryKey: ['programs', gymId] });
    },
  });
};