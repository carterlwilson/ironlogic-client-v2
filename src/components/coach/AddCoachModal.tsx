"use client";

import { useState } from "react";
import {
  Modal,
  Button,
  Stack,
  TextInput,
  Select,
  PasswordInput,
  Alert
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { IconInfoCircle } from "@tabler/icons-react";
import { useAuth } from "@/contexts/AuthContext";
import { apiClient } from "@/lib/api/client";
import { Coach } from "@/types/api";

interface AddCoachModalProps {
  opened: boolean;
  onClose: () => void;
  onCoachAdded: (coach: Coach) => void;
}

interface AddCoachForm {
  email: string;
  name: string;
  password: string;
  role: 'trainer' | 'owner';
}

export function AddCoachModal({ opened, onClose, onCoachAdded }: AddCoachModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const currentGymId = user?.gymMemberships?.[0]?.gym?.id;

  const form = useForm<AddCoachForm>({
    initialValues: {
      email: '',
      name: '',
      password: '',
      role: 'trainer'
    },
    validate: {
      email: (value) => {
        if (!value) return 'Email is required';
        if (!/^\S+@\S+\.\S+$/.test(value)) return 'Invalid email format';
        return null;
      },
      name: (value) => !value ? 'Name is required' : null,
      password: (value) => {
        if (!value) return 'Password is required';
        if (value.length < 6) return 'Password must be at least 6 characters';
        return null;
      },
      role: (value) => !value ? 'Role is required' : null,
    },
  });

  const handleSubmit = async (values: AddCoachForm) => {
    if (!currentGymId) {
      setError('No gym selected');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const coach = await apiClient.addCoachToGym(currentGymId, values) as any;
      
      // If we get here, the API call was successful (no error thrown)
      onCoachAdded(coach);
      form.reset();
      onClose();
    } catch (error: any) {
      console.error('Error adding coach:', error);
      setError(error.message || 'Failed to add coach. Please try again.');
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
      title="Add New Coach"
      size="md"
    >
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="md">
          <Alert 
            icon={<IconInfoCircle size={16} />} 
            variant="light"
            color="blue"
          >
            Add a new trainer or owner to your gym. If the email already exists, 
            they'll be added to your gym with the selected role.
          </Alert>

          {error && (
            <Alert color="red" variant="light">
              {error}
            </Alert>
          )}

          <TextInput
            label="Email Address"
            placeholder="coach@example.com"
            {...form.getInputProps('email')}
            required
          />

          <TextInput
            label="Full Name"
            placeholder="Enter coach's name"
            {...form.getInputProps('name')}
            required
          />

          <PasswordInput
            label="Password"
            placeholder="Enter password"
            description="Required for new accounts. Minimum 6 characters."
            {...form.getInputProps('password')}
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
              Add Coach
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