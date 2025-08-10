'use client';

import { useState } from 'react';
import { Modal, Text, Button, Group, Stack } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useDeleteBenchmarkTemplate } from '@/lib/hooks/useBenchmarkTemplates';
import { useQueryClient } from '@tanstack/react-query';
import type { BenchmarkTemplate } from '@ironlogic/shared';

interface DeleteBenchmarkTemplateModalProps {
  opened: boolean;
  onClose: () => void;
  template: BenchmarkTemplate;
}

export function DeleteBenchmarkTemplateModal({ opened, onClose, template }: DeleteBenchmarkTemplateModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const queryClient = useQueryClient();
  const deleteMutation = useDeleteBenchmarkTemplate();

  const handleDelete = async () => {
    setIsLoading(true);
    try {
      await deleteMutation.mutateAsync(template.id);

      notifications.show({
        title: 'Success',
        message: 'Benchmark template deleted successfully',
        color: 'green',
      });

      // Manually invalidate cache to ensure immediate UI update
      queryClient.invalidateQueries({ queryKey: ['benchmark-templates'] });
      
      onClose();
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.message || 'Failed to delete benchmark template',
        color: 'red',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="Delete Benchmark Template"
      size="md"
    >
      <Stack gap="md">
        <Text>
          Are you sure you want to delete the benchmark template <strong>&quot;{template.name}&quot;</strong>?
        </Text>
        
        <Text size="sm" c="dimmed">
          This action cannot be undone. This will permanently delete the benchmark template.
        </Text>

        <Group justify="flex-end" mt="md">
          <Button variant="subtle" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button color="red" onClick={handleDelete} loading={isLoading}>
            Delete Template
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}