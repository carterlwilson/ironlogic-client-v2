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
import { useUpdateClient, useGymPrograms } from "@/lib/api/hooks";
import type { Client } from "@ironlogic/shared";
import { useEffect } from "react";

interface EditClientModalProps {
  opened: boolean;
  onClose: () => void;
  client: Client;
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

export function EditClientModal({ opened, onClose, client, gymId }: EditClientModalProps) {
  const updateClient = useUpdateClient(gymId, client.id);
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

  // Update form values when client changes
  useEffect(() => {
    if (client) {
      form.setValues({
        email: client.email,
        firstName: client.firstName,
        lastName: client.lastName,
        programId: client.programId || undefined,
        weight: client.weight || undefined,
        membershipStatus: client.membershipStatus,
      });
    }
  }, [client]);

  const handleSubmit = async (values: ClientFormData) => {
    try {
      await updateClient.mutateAsync({
        ...values,
        programId: values.programId || undefined,
        weight: values.weight || undefined,
      });
      
      notifications.show({
        title: "Client updated",
        message: `${values.firstName} ${values.lastName} has been updated successfully.`,
        color: "green",
      });
      
      onClose();
    } catch (error: any) {
      notifications.show({
        title: "Error",
        message: error.message || "Failed to update client",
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
      title="Edit Client"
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
            <Button type="submit" loading={updateClient.isPending}>
              Update Client
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}