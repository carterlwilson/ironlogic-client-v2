"use client";

import { useForm } from "@mantine/form";
import {
  Modal,
  TextInput,
  Button,
  Stack,
  Select,
  NumberInput,
  Group,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useCreateClient, useGymPrograms } from "@/lib/api/hooks";

interface CreateClientModalProps {
  opened: boolean;
  onClose: () => void;
  gymId: string;
}

interface ClientFormData {
  email: string;
  firstName: string;
  lastName: string;
  programId?: string;
  weight?: number;
  membershipStatus: "active" | "inactive" | "suspended";
}

export function CreateClientModal({ opened, onClose, gymId }: CreateClientModalProps) {
  const createClient = useCreateClient(gymId);
  const { data: programs } = useGymPrograms(gymId, true); // Only templates

  const form = useForm<ClientFormData>({
    initialValues: {
      email: "",
      firstName: "",
      lastName: "",
      programId: undefined,
      weight: undefined,
      membershipStatus: "active",
    },
    validate: {
      email: (value) => {
        if (!value) return "Email is required";
        if (!/^\S+@\S+\.\S+$/.test(value)) return "Invalid email format";
        return null;
      },
      firstName: (value) => !value ? "First name is required" : null,
      lastName: (value) => !value ? "Last name is required" : null,
      weight: (value) => {
        if (value !== undefined && value <= 0) return "Weight must be positive";
        return null;
      },
    },
  });

  const handleSubmit = async (values: ClientFormData) => {
    try {
      await createClient.mutateAsync({
        ...values,
        programId: values.programId || undefined,
        weight: values.weight || undefined,
      });
      
      notifications.show({
        title: "Client created",
        message: `${values.firstName} ${values.lastName} has been added. Default password is "password123".`,
        color: "green",
      });
      
      form.reset();
      onClose();
    } catch (error: any) {
      notifications.show({
        title: "Error",
        message: error.message || "Failed to create client",
        color: "red",
      });
    }
  };

  const programOptions = programs?.map((program) => ({
    value: program.id,
    label: program.name,
  })) || [];

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="Add New Client"
      size="md"
    >
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="md">
          <TextInput
            label="Email"
            placeholder="client@example.com"
            required
            {...form.getInputProps("email")}
          />
          
          <Group grow>
            <TextInput
              label="First Name"
              placeholder="John"
              required
              {...form.getInputProps("firstName")}
            />
            
            <TextInput
              label="Last Name"
              placeholder="Doe"
              required
              {...form.getInputProps("lastName")}
            />
          </Group>

          <Select
            label="Program Template"
            placeholder="Select a program template"
            data={programOptions}
            clearable
            {...form.getInputProps("programId")}
          />

          <NumberInput
            label="Weight (lbs)"
            placeholder="150"
            min={1}
            {...form.getInputProps("weight")}
          />

          <Select
            label="Membership Status"
            data={[
              { value: "active", label: "Active" },
              { value: "inactive", label: "Inactive" },
              { value: "suspended", label: "Suspended" },
            ]}
            {...form.getInputProps("membershipStatus")}
          />

          <Group justify="flex-end" mt="md">
            <Button variant="subtle" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={createClient.isPending}>
              Add Client
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}