"use client";

import { useState } from 'react';
import {
  Modal,
  Stack,
  Button,
  Group,
  Text,
  Alert,
  LoadingOverlay,
  List
} from '@mantine/core';
import { IconTrash, IconAlertCircle, IconTags } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { useDeleteActivityGroup } from '@/lib/api/hooks';
import { ActivityGroup, ActivityTemplate } from '@/types/admin';
import { useQueryClient } from '@tanstack/react-query';

interface DeleteActivityGroupModalProps {
  opened: boolean;
  onClose: () => void;
  group: ActivityGroup | null;
  templates: ActivityTemplate[];
}

export function DeleteActivityGroupModal({ 
  opened, 
  onClose, 
  group, 
  templates 
}: DeleteActivityGroupModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const deleteGroupMutation = useDeleteActivityGroup();

  // Find templates that belong to this group
  const affectedTemplates = templates.filter(template => template.activityGroupId === group?.id);

  const handleConfirmDelete = async () => {
    if (!group) return;

    try {
      setLoading(true);
      setError(null);
      
      await deleteGroupMutation.mutateAsync(group.id);
      
      // Manually invalidate to ensure UI updates
      await queryClient.invalidateQueries({ queryKey: ["activity-groups"] });
      await queryClient.invalidateQueries({ queryKey: ["activity-templates"] });
      
      notifications.show({
        title: 'Success',
        message: `Activity group "${group.name}" and ${affectedTemplates.length} associated templates have been deleted successfully`,
        color: 'green'
      });
      
      onClose();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete activity group';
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

  if (!group) return null;

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title={
        <Group gap="xs">
          <IconTrash size="1.2rem" color="var(--mantine-color-red-6)" />
          <Text fw={600} size="lg">
            Delete Activity Group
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
              Are you sure you want to delete this activity group? This action cannot be undone.
            </Text>
            
            <Group gap="xs" mt="sm">
              <IconTags size="1rem" color="var(--mantine-color-gray-6)" />
              <Text size="sm" fw={600}>
                {group.name}
              </Text>
            </Group>
          </Stack>
        </Alert>

        {affectedTemplates.length > 0 && (
          <Alert
            icon={<IconAlertCircle size="1rem" />}
            title="Cascade Delete Warning"
            color="orange"
            variant="light"
          >
            <Stack gap="xs">
              <Text size="sm">
                Deleting this group will also leave the following {affectedTemplates.length} activity template{affectedTemplates.length !== 1 ? 's' : ''} without a group:
              </Text>
              
              <List size="sm" spacing="xs">
                {affectedTemplates.slice(0, 5).map((template) => (
                  <List.Item key={template.id}>
                    {template.name}
                  </List.Item>
                ))}
                {affectedTemplates.length > 5 && (
                  <List.Item>
                    <Text fs="italic" c="gray.6">
                      ... and {affectedTemplates.length - 5} more
                    </Text>
                  </List.Item>
                )}
              </List>
            </Stack>
          </Alert>
        )}

        <Text size="sm" c="gray.6">
          All associated templates and activities will also be permanently deleted. This action is handled automatically by the server.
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
            Delete Group {affectedTemplates.length > 0 && `& ${affectedTemplates.length} Templates`}
          </Button>
        </Group>
      </Stack>
      
      <LoadingOverlay visible={loading} />
    </Modal>
  );
}