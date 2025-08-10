import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import type { BenchmarkTemplate } from '@ironlogic/shared';

export const useBenchmarkTemplates = () => {
  return useQuery({
    queryKey: ['benchmark-templates'],
    queryFn: () => apiClient.getBenchmarkTemplates() as Promise<BenchmarkTemplate[]>,
  });
};

export const useBenchmarkTemplatesByType = (type: 'Lift' | 'Other') => {
  return useQuery({
    queryKey: ['benchmark-templates', 'type', type],
    queryFn: () => apiClient.getBenchmarkTemplatesByType(type) as Promise<BenchmarkTemplate[]>,
  });
};

export const useCreateBenchmarkTemplate = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (templateData: Omit<BenchmarkTemplate, 'id' | 'createdAt' | 'updatedAt'>) =>
      apiClient.createBenchmarkTemplate(templateData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['benchmark-templates'] });
    },
  });
};

export const useUpdateBenchmarkTemplate = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<BenchmarkTemplate> }) =>
      apiClient.updateBenchmarkTemplate(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['benchmark-templates'] });
    },
  });
};

export const useDeleteBenchmarkTemplate = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => apiClient.deleteBenchmarkTemplate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['benchmark-templates'] });
    },
  });
};