"use client";

import { useState } from 'react';
import {
  Modal,
  Button,
  Stack,
  TextInput,
  Textarea,
  Group,
  Text,
  Alert
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconCheck, IconX, IconBuilding } from '@tabler/icons-react';
import { CreateGymRequest } from '@ironlogic/shared';
import { adminApi } from '@/lib/admin-api';

interface CreateGymModalProps {
  opened: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function CreateGymModal({ opened, onClose, onSuccess }: CreateGymModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<CreateGymRequest>({
    initialValues: {
      name: '',
      description: '',
      address: '',
      phone: '',
      email: ''
    },
    validate: {
      name: (value) => (value.trim().length < 2 ? 'Gym name must be at least 2 characters' : null),
      address: (value) => (value.trim().length < 5 ? 'Address must be at least 5 characters' : null),
      phone: (value) => (value.trim().length < 10 ? 'Phone number must be at least 10 characters' : null),
      email: (value) => {
        if (!value.trim()) return 'Email is required';
        if (!/^\S+@\S+$/.test(value)) return 'Invalid email format';
        return null;
      }
    }
  });

  const handleSubmit = async (values: CreateGymRequest) => {
    try {
      setLoading(true);
      setError(null);

      await adminApi.createGym(values);

      notifications.show({
        title: 'Success',
        message: 'Gym created successfully!',
        color: 'green',
        icon: <IconCheck size="1rem" />
      });

      form.reset();
      onSuccess();
      onClose();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create gym';
      setError(errorMessage);
      notifications.show({
        title: 'Error',
        message: errorMessage,
        color: 'red',
        icon: <IconX size="1rem" />
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      form.reset();
      setError(null);
      onClose();
    }
  };

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title={
        <Group gap="sm">
          <IconBuilding size="1.2rem" />
          <Text fw={600}>Create New Gym</Text>
        </Group>
      }
      size="md"
    >
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="md">
          {error && (
            <Alert color="red" variant="light">
              {error}
            </Alert>
          )}

          <TextInput
            label="Gym Name"
            placeholder="Enter gym name"
            required
            {...form.getInputProps('name')}
          />

          <Textarea
            label="Description"
            placeholder="Enter gym description (optional)"
            rows={3}
            {...form.getInputProps('description')}
          />

          <TextInput
            label="Address"
            placeholder="Enter gym address"
            required
            {...form.getInputProps('address')}
          />

          <TextInput
            label="Phone Number"
            placeholder="Enter phone number"
            required
            {...form.getInputProps('phone')}
          />

          <TextInput
            label="Email"
            placeholder="Enter gym email"
            required
            type="email"
            {...form.getInputProps('email')}
          />

          <Group justify="flex-end" gap="sm">
            <Button
              variant="light"
              onClick={handleClose}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              color="forest"
              loading={loading}
            >
              Create Gym
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}