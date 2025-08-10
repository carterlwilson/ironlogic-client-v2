"use client";

import { useState, useEffect } from "react";
import {
  Modal,
  Button,
  Stack,
  TextInput,
  Select,
  Alert
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { IconInfoCircle } from "@tabler/icons-react";
import { useAuth } from "@/contexts/AuthContext";
import { apiClient } from "@/lib/api/client";
import { Coach } from "@/types/api";

interface EditCoachModalProps {
  opened: boolean;
  onClose: () => void;
  onCoachUpdated: (coach: Coach) => void;
  coach: Coach | null;
}

interface EditCoachForm {
  name: string;
  role: 'trainer' | 'owner';
}

export function EditCoachModal({ opened, onClose, onCoachUpdated, coach }: EditCoachModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const currentGymId = user?.gymMemberships?.[0]?.gym?.id;

  const form = useForm<EditCoachForm>({
    initialValues: {
      name: '',
      role: 'trainer'
    },
    validate: {
      name: (value) => !value ? 'Name is required' : null,
      role: (value) => !value ? 'Role is required' : null,
    },
  });

  // Update form when coach changes
  useEffect(() => {
    if (coach) {
      form.setValues({
        name: coach.name,
        role: coach.role
      });
    }
  }, [coach]);

  const handleSubmit = async (values: EditCoachForm) => {
    if (!currentGymId || !coach) {
      setError('No gym selected or coach not found');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const updatedCoach = await apiClient.updateCoach(currentGymId, coach.id, values) as any;
      
      // If we get here, the API call was successful (no error thrown)
      onCoachUpdated(updatedCoach);
      onClose();
    } catch (error: any) {
      console.error('Error updating coach:', error);
      setError(error.message || 'Failed to update coach. Please try again.');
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
      title="Edit Coach"
      size="md"
    >
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="md">
          <Alert 
            icon={<IconInfoCircle size={16} />} 
            variant="light"
            color="blue"
          >
            Update coach information and role. Email addresses cannot be changed.
          </Alert>

          {error && (
            <Alert color="red" variant="light">
              {error}
            </Alert>
          )}

          <TextInput
            label="Email Address"
            value={coach?.email || ''}
            disabled
            description="Email addresses cannot be changed"
          />

          <TextInput
            label="Full Name"
            placeholder="Enter coach's name"
            {...form.getInputProps('name')}
            required
          />

          <Select
            label="Role"
            description="Owners can manage all gym settings, trainers can manage their own schedules"
            data={[
              { value: 'trainer', label: 'Trainer' },
              { value: 'owner', label: 'Owner' }
            ]}
            {...form.getInputProps('role')}
            required
          />

          <Stack gap="sm" mt="md">
            <Button 
              type="submit" 
              loading={loading}
              fullWidth
            >
              Update Coach
            </Button>
            <Button 
              variant="light" 
              onClick={handleClose}
              fullWidth
            >
              Cancel
            </Button>
          </Stack>
        </Stack>
      </form>
    </Modal>
  );
}