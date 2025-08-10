'use client';

import { useState } from 'react';
import { Modal, Text, Button, Group, Stack } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useDeleteProgram } from '@/lib/hooks/usePrograms';
import { useAuth } from '@/contexts/AuthContext';
import type { Program } from '@ironlogic/shared';

interface DeleteProgramModalProps {
  opened: boolean;
  onClose: () => void;
  program: Program;
}

export function DeleteProgramModal({ opened, onClose, program }: DeleteProgramModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();
  const deleteMutation = useDeleteProgram();

  const gymId = user?.gymMemberships?.[0]?.gym?.id;

  const handleDelete = async () => {
    if (!gymId) return;

    setIsLoading(true);
    try {
      await deleteMutation.mutateAsync({
        gymId,
        programId: program.id,
      });

      notifications.show({
        title: 'Success',
        message: `Program "${program.name}" deleted successfully`,
        color: 'green',
      });

      onClose();
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.message || 'Failed to delete program',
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
      title="Delete Program"
      size="md"
    >
      <Stack gap="md">
        <Text>
          Are you sure you want to delete the program <strong>&quot;{program.name}&quot;</strong>?
        </Text>
        
        <Text size="sm" c="dimmed">
          This action cannot be undone. This will permanently delete the program and all its blocks, weeks, days, and activities.
        </Text>

        <Group justify="flex-end" mt="md">
          <Button variant="subtle" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button color="red" onClick={handleDelete} loading={isLoading}>
            Delete Program
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}