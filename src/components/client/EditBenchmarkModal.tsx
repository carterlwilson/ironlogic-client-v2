"use client";

import { useEffect } from "react";
import { useForm } from "@mantine/form";
import {
  Modal,
  Button,
  Stack,
  NumberInput,
  Group,
  Textarea,
  TextInput,
} from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { notifications } from "@mantine/notifications";
import { useUpdateClientBenchmark } from "@/lib/api/hooks";
import type { Benchmark } from "@ironlogic/shared";

interface EditBenchmarkModalProps {
  opened: boolean;
  onClose: () => void;
  benchmark: Benchmark;
  gymId: string;
  clientId: string;
}

interface BenchmarkFormData {
  notes?: string;
  recordedAt: Date;
  // Lift-specific
  weight?: number;
  // Other-specific
  value?: number;
  unit?: string;
  measurementNotes?: string;
}

export function EditBenchmarkModal({ opened, onClose, benchmark, gymId, clientId }: EditBenchmarkModalProps) {
  const updateBenchmark = useUpdateClientBenchmark(gymId, clientId, benchmark.id);

  const form = useForm<BenchmarkFormData>({
    initialValues: {
      notes: "",
      recordedAt: new Date(),
      weight: undefined,
      value: undefined,
      unit: "",
      measurementNotes: "",
    },
    validate: {
      weight: (value) => {
        if (benchmark.type === "Lift" && (!value || value <= 0)) {
          return "Weight is required for lift benchmarks";
        }
        return null;
      },
      value: (value) => {
        if (benchmark.type === "Other" && (!value || value <= 0)) {
          return "Value is required for other benchmarks";
        }
        return null;
      },
      unit: (value) => {
        if (benchmark.type === "Other" && !value) {
          return "Unit is required for other benchmarks";
        }
        return null;
      },
    },
  });

  // Update form values when benchmark changes
  useEffect(() => {
    if (benchmark) {
      form.setValues({
        notes: benchmark.notes || "",
        recordedAt: new Date(benchmark.recordedAt),
        weight: benchmark.weight,
        value: benchmark.value,
        unit: benchmark.unit || "",
        measurementNotes: benchmark.measurementNotes || "",
      });
    }
  }, [benchmark]);

  const handleSubmit = async (values: BenchmarkFormData) => {
    try {
      const payload: any = {
        notes: values.notes,
        recordedAt: values.recordedAt.toISOString(),
      };

      if (benchmark.type === "Lift") {
        payload.weight = values.weight;
      } else {
        payload.value = values.value;
        payload.unit = values.unit;
        payload.measurementNotes = values.measurementNotes;
      }

      await updateBenchmark.mutateAsync(payload);
      
      notifications.show({
        title: "Benchmark updated",
        message: `${benchmark.name} benchmark has been updated successfully.`,
        color: "green",
      });
      
      onClose();
    } catch (error: any) {
      notifications.show({
        title: "Error",
        message: error.message || "Failed to update benchmark",
        color: "red",
      });
    }
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={`Edit ${benchmark.name} Benchmark`}
      size="md"
    >
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="md">
          <DateInput
            label="Date Recorded"
            placeholder="Select date"
            required
            {...form.getInputProps("recordedAt")}
          />

          {benchmark.type === "Lift" && (
            <NumberInput
              label="Weight (lbs)"
              placeholder="Enter weight"
              min={1}
              required
              {...form.getInputProps("weight")}
            />
          )}

          {benchmark.type === "Other" && (
            <Group grow>
              <NumberInput
                label="Value"
                placeholder="Enter measurement"
                min={0}
                required
                {...form.getInputProps("value")}
              />
              <TextInput
                label="Unit"
                placeholder="e.g., inches, seconds"
                required
                {...form.getInputProps("unit")}
              />
            </Group>
          )}

          {benchmark.type === "Other" && (
            <Textarea
              label="Measurement Notes"
              placeholder="Additional details about this measurement"
              {...form.getInputProps("measurementNotes")}
            />
          )}

          <Textarea
            label="Notes"
            placeholder="Any additional notes about this benchmark"
            {...form.getInputProps("notes")}
          />

          <Group justify="flex-end" mt="md">
            <Button variant="subtle" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={updateBenchmark.isPending}>
              Update Benchmark
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}