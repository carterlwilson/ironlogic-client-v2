"use client";

import { useState } from 'react';
import {
  Modal,
  Stack,
  TextInput,
  Button,
  Group,
  Text,
  Alert,
  LoadingOverlay
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { IconTags, IconAlertCircle } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { useCreateActivityGroup } from '@/lib/api/hooks';
import { useQueryClient } from '@tanstack/react-query';

interface CreateActivityGroupModalProps {
  opened: boolean;
  onClose: () => void;
}

interface CreateGroupFormData {
  name: string;
}

export function CreateActivityGroupModal({ opened, onClose }: CreateActivityGroupModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const createGroupMutation = useCreateActivityGroup();

  const form = useForm<CreateGroupFormData>({
    initialValues: {
      name: ''
    },
    validate: {
      name: (value) => {
        if (!value?.trim()) return 'Group name is required';
        if (value.length > 100) return 'Group name must be 100 characters or less';
        return null;
      }
    }
  });

  const handleSubmit = async (values: CreateGroupFormData) => {
    try {
      setLoading(true);
      setError(null);
      
      const groupData = {
        name: values.name.trim()
      };

      await createGroupMutation.mutateAsync(groupData);
      
      // Manually invalidate to ensure UI updates
      await queryClient.invalidateQueries({ queryKey: ["activity-groups"] });
      
      notifications.show({
        title: 'Success',
        message: `Activity group "${groupData.name}" has been created successfully`,
        color: 'green'
      });
      
      form.reset();
      onClose();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create activity group';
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
    form.reset();
    setError(null);
    onClose();
  };

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title={
        <Group gap="xs">
          <IconTags size="1.2rem" color="var(--mantine-color-forest-6)" />
          <Text fw={600} size="lg">
            Create Activity Group
          </Text>
        </Group>
      }
      size="md"
      centered
    >
      <form onSubmit={form.onSubmit(handleSubmit)}>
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

          <TextInput
            label="Group Name"
            placeholder="Enter activity group name"
            leftSection={<IconTags size="1rem" />}
            required
            {...form.getInputProps('name')}
          />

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
              type="submit"
              variant="filled"
              color="forest"
              loading={loading}
            >
              Create Group
            </Button>
          </Group>
        </Stack>
      </form>
      
      <LoadingOverlay visible={loading} />
    </Modal>
  );
}