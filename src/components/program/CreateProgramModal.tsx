'use client';

import { useState } from 'react';
import { Modal, TextInput, Button, Stack, Group } from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { useRouter } from 'next/navigation';
import { useCreateProgram } from '@/lib/hooks/usePrograms';
import { useAuth } from '@/contexts/AuthContext';

interface CreateProgramModalProps {
  opened: boolean;
  onClose: () => void;
}

interface FormData {
  name: string;
}

export function CreateProgramModal({ opened, onClose }: CreateProgramModalProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();
  const createMutation = useCreateProgram();

  const gymId = user?.gymMemberships?.[0]?.gym?.id;

  const form = useForm<FormData>({
    initialValues: {
      name: '',
    },
    validate: {
      name: (value) => (value.trim().length > 0 ? null : 'Program name is required'),
    },
  });

  const handleSubmit = async (values: FormData) => {
    if (!gymId) return;

    setIsLoading(true);
    try {
      const result = await createMutation.mutateAsync({
        gymId,
        programData: {
          name: values.name.trim(),
          isTemplate: true,
          blocks: [],
        },
      });

      notifications.show({
        title: 'Success',
        message: 'Program template created successfully',
        color: 'green',
      });

      form.reset();
      onClose();

      // Navigate to the program builder
      router.push(`/programs/builder/${(result as any).id}`);
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.message || 'Failed to create program template',
        color: 'red',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    form.reset();
    onClose();
  };

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title="Create Program Template"
      size="md"
    >
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="md">
          <TextInput
            label="Program Name"
            placeholder="Enter program name"
            required
            {...form.getInputProps('name')}
          />

          <Group justify="flex-end" mt="md">
            <Button variant="subtle" onClick={handleClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" loading={isLoading}>
              Create & Open Builder
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}