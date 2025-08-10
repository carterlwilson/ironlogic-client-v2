"use client";

import { useState, useEffect } from 'react';
import {
  Modal,
  Stack,
  TextInput,
  Textarea,
  Button,
  Group,
  Text,
  Alert,
  LoadingOverlay
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { IconMapPin, IconAlertCircle, IconBuilding, IconPhone } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { useUpdateLocation } from '@/lib/api/hooks';
import { GymLocation } from '@/types/admin';
import { useQueryClient } from '@tanstack/react-query';

interface EditLocationModalProps {
  opened: boolean;
  onClose: () => void;
  location: GymLocation | null;
  gymId: string;
}

interface EditLocationFormData {
  name: string;
  address: string;
  phone: string;
}

export function EditLocationModal({ opened, onClose, location, gymId }: EditLocationModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const updateLocationMutation = useUpdateLocation(gymId, location?.id || '');

  const form = useForm<EditLocationFormData>({
    initialValues: {
      name: '',
      address: '',
      phone: ''
    },
    validate: {
      name: (value) => {
        if (!value?.trim()) return 'Location name is required';
        if (value.length > 100) return 'Location name must be 100 characters or less';
        return null;
      },
      address: (value) => {
        if (!value?.trim()) return 'Address is required';
        if (value.length > 200) return 'Address must be 200 characters or less';
        return null;
      },
      phone: (value) => {
        if (value && !/^[\d\s\+\-\(\)]+$/.test(value)) {
          return 'Please enter a valid phone number';
        }
        return null;
      }
    }
  });

  // Update form when location changes
  useEffect(() => {
    if (location && opened) {
      form.setValues({
        name: location.name || '',
        address: location.address || '',
        phone: (location as any).phone || '' // GymLocation type may not have phone, but API does
      });
    }
  }, [location, opened]);

  const handleSubmit = async (values: EditLocationFormData) => {
    if (!location) return;

    try {
      setLoading(true);
      setError(null);
      
      const locationData = {
        name: values.name.trim(),
        address: values.address.trim(),
        phone: values.phone.trim() || undefined
      };

      await updateLocationMutation.mutateAsync(locationData);
      
      // Manually invalidate the locations cache to ensure UI updates
      await queryClient.invalidateQueries({ queryKey: ["gym", gymId, "locations"] });
      
      notifications.show({
        title: 'Success',
        message: `Location "${locationData.name}" has been updated successfully`,
        color: 'green'
      });
      
      onClose();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update location';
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

  if (!location) return null;

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title={
        <Group gap="xs">
          <IconMapPin size="1.2rem" color="var(--mantine-color-forest-6)" />
          <Text fw={600} size="lg">
            Edit Location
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
            label="Location Name"
            placeholder="Enter location name"
            leftSection={<IconBuilding size="1rem" />}
            required
            {...form.getInputProps('name')}
          />

          <Textarea
            label="Address"
            placeholder="Enter the full address"
            leftSection={<IconMapPin size="1rem" />}
            required
            rows={3}
            {...form.getInputProps('address')}
          />

          <TextInput
            label="Phone Number"
            placeholder="Enter phone number (optional)"
            leftSection={<IconPhone size="1rem" />}
            {...form.getInputProps('phone')}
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
              Update Location
            </Button>
          </Group>
        </Stack>
      </form>
      
      <LoadingOverlay visible={loading} />
    </Modal>
  );
}