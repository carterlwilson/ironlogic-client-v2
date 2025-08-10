"use client";

import { useState } from 'react';
import {
  Modal,
  Stack,
  Button,
  Group,
  Text,
  Alert,
  LoadingOverlay
} from '@mantine/core';
import { IconTrash, IconAlertCircle, IconMapPin } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { useDeleteLocation } from '@/lib/api/hooks';
import { GymLocation } from '@/types/admin';
import { useQueryClient } from '@tanstack/react-query';

interface DeleteLocationConfirmationProps {
  opened: boolean;
  onClose: () => void;
  location: GymLocation | null;
  gymId: string;
}

export function DeleteLocationConfirmation({ 
  opened, 
  onClose, 
  location, 
  gymId 
}: DeleteLocationConfirmationProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const deleteLocationMutation = useDeleteLocation(gymId);

  const handleConfirmDelete = async () => {
    if (!location) return;

    try {
      setLoading(true);
      setError(null);
      
      await deleteLocationMutation.mutateAsync(location.id);
      
      // Manually invalidate the locations cache to ensure UI updates
      await queryClient.invalidateQueries({ queryKey: ["gym", gymId, "locations"] });
      
      notifications.show({
        title: 'Success',
        message: `Location "${location.name}" has been deleted successfully`,
        color: 'green'
      });
      
      onClose();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete location';
      setError(errorMessage);
      notifications.show({
        title: 'Error',
        message: errorMessage,
        color: 'red'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setError(null);
    onClose();
  };

  if (!location) return null;

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title={
        <Group gap="xs">
          <IconTrash size="1.2rem" color="var(--mantine-color-red-6)" />
          <Text fw={600} size="lg">
            Delete Location
          </Text>
        </Group>
      }
      size="md"
      centered
    >
      <Stack gap="md">
        {error && (
          <Alert
            icon={<IconAlertCircle size="1rem" />}
            title="Error"
            color="red"
            variant="light"
          >
            {error}
          </Alert>
        )}

        <Alert
          icon={<IconAlertCircle size="1rem" />}
          title="Confirm Deletion"
          color="red"
          variant="light"
        >
          <Stack gap="xs">
            <Text size="sm">
              Are you sure you want to delete this location? This action cannot be undone.
            </Text>
            
            <Group gap="xs" mt="sm">
              <IconMapPin size="1rem" color="var(--mantine-color-gray-6)" />
              <Text size="sm" fw={600}>
                {location.name}
              </Text>
            </Group>
            
            <Text size="xs" c="gray.6">
              {location.address}
            </Text>
          </Stack>
        </Alert>

        <Text size="sm" c="gray.6">
          All associated schedules and bookings will also be permanently deleted.
        </Text>

        <Group justify="flex-end" mt="md">
          <Button
            variant="light"
            color="gray"
            onClick={handleClose}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            variant="filled"
            color="red"
            loading={loading}
            onClick={handleConfirmDelete}
            leftSection={<IconTrash size="1rem" />}
          >
            Delete Location
          </Button>
        </Group>
      </Stack>
      
      <LoadingOverlay visible={loading} />
    </Modal>
  );
}