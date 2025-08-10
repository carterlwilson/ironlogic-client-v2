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
import { IconTrash, IconAlertCircle, IconTemplate } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { useDeleteActivityTemplate } from '@/lib/api/hooks';
import { ActivityTemplate } from '@/types/admin';
import { useQueryClient } from '@tanstack/react-query';

interface DeleteActivityTemplateModalProps {
  opened: boolean;
  onClose: () => void;
  template: ActivityTemplate | null;
}

export function DeleteActivityTemplateModal({ 
  opened, 
  onClose, 
  template
}: DeleteActivityTemplateModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const deleteTemplateMutation = useDeleteActivityTemplate();

  const handleConfirmDelete = async () => {
    if (!template) return;

    try {
      setLoading(true);
      setError(null);
      
      await deleteTemplateMutation.mutateAsync(template.id);
      
      // Manually invalidate to ensure UI updates
      await queryClient.invalidateQueries({ queryKey: ["activity-templates"] });
      await queryClient.invalidateQueries({ queryKey: ["activity-groups"] });
      
      notifications.show({
        title: 'Success',
        message: `Activity template "${template.name}" has been deleted successfully`,
        color: 'green'
      });
      
      onClose();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete activity template';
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

  if (!template) return null;

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title={
        <Group gap="xs">
          <IconTrash size="1.2rem" color="var(--mantine-color-red-6)" />
          <Text fw={600} size="lg">
            Delete Activity Template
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
              Are you sure you want to delete this activity template? This action cannot be undone.
            </Text>
            
            <Group gap="xs" mt="sm">
              <IconTemplate size="1rem" color="var(--mantine-color-gray-6)" />
              <Text size="sm" fw={600}>
                {template.name}
              </Text>
            </Group>
            
            {template.description && (
              <Text size="xs" c="gray.6">
                {template.description}
              </Text>
            )}
          </Stack>
        </Alert>

        <Text size="sm" c="gray.6">
          This will only delete the template. Any activities created from this template will remain unchanged.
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
            Delete Template
          </Button>
        </Group>
      </Stack>
      
      <LoadingOverlay visible={loading} />
    </Modal>
  );
}