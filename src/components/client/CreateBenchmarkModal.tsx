"use client";

import { useState, useEffect } from "react";
import { useForm } from "@mantine/form";
import {
  Modal,
  TextInput,
  Button,
  Stack,
  Select,
  NumberInput,
  Group,
  Textarea,
} from "@mantine/core";
import { DatePickerInput } from "@mantine/dates";
import { notifications } from "@mantine/notifications";
import { useCreateClientBenchmark, useBenchmarkTemplates } from "@/lib/api/hooks";

interface CreateBenchmarkModalProps {
  opened: boolean;
  onClose: () => void;
  gymId: string;
  clientId: string;
}

interface BenchmarkFormData {
  benchmarkTemplateId: string;
  notes?: string;
  recordedAt: Date;
  // Lift-specific
  weight?: number;
  // Other-specific
  value?: number;
  unit?: string;
  measurementNotes?: string;
}

export function CreateBenchmarkModal({ opened, onClose, gymId, clientId }: CreateBenchmarkModalProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const createBenchmark = useCreateClientBenchmark(gymId, clientId);
  const { data: templates } = useBenchmarkTemplates();

  const form = useForm<BenchmarkFormData>({
    initialValues: {
      benchmarkTemplateId: "",
      notes: "",
      recordedAt: new Date(),
      weight: undefined,
      value: undefined,
      unit: "",
      measurementNotes: "",
    },
    validate: {
      benchmarkTemplateId: (value) => !value ? "Benchmark template is required" : null,
      weight: (value) => {
        if (selectedTemplate?.benchmarkType === "Lift" && (!value || value <= 0)) {
          return "Weight is required for lift benchmarks";
        }
        return null;
      },
      value: (value) => {
        if (selectedTemplate?.benchmarkType === "Other" && (!value || value <= 0)) {
          return "Value is required for other benchmarks";
        }
        return null;
      },
      unit: (value) => {
        if (selectedTemplate?.benchmarkType === "Other" && !value) {
          return "Unit is required for other benchmarks";
        }
        return null;
      },
    },
  });

  // Update selected template when template ID changes
  useEffect(() => {
    if (form.values.benchmarkTemplateId && templates) {
      const template = templates.find(t => t.id === form.values.benchmarkTemplateId);
      setSelectedTemplate(template);
      
      // Reset type-specific fields when template changes
      if (template?.benchmarkType === "Lift") {
        form.setFieldValue("value", undefined);
        form.setFieldValue("unit", "");
        form.setFieldValue("measurementNotes", "");
      } else {
        form.setFieldValue("weight", undefined);
      }
    }
  }, [form.values.benchmarkTemplateId, templates]);

  const handleSubmit = async (values: BenchmarkFormData) => {
    try {
      // Handle date properly to avoid timezone issues
      let recordedAtISO: string;
      if (values.recordedAt) {
        const date = new Date(values.recordedAt);
        // Set time to noon to avoid timezone shifting the date
        date.setHours(12, 0, 0, 0);
        recordedAtISO = date.toISOString();
      } else {
        const now = new Date();
        now.setHours(12, 0, 0, 0);
        recordedAtISO = now.toISOString();
      }

      const payload: any = {
        benchmarkTemplateId: values.benchmarkTemplateId,
        notes: values.notes,
        recordedAt: recordedAtISO,
      };

      if (selectedTemplate?.benchmarkType === "Lift") {
        payload.weight = values.weight;
      } else {
        payload.value = values.value;
        payload.unit = values.unit;
        payload.measurementNotes = values.measurementNotes;
      }

      await createBenchmark.mutateAsync(payload);
      
      notifications.show({
        title: "Benchmark recorded",
        message: `${selectedTemplate?.name} benchmark has been added successfully.`,
        color: "green",
      });
      
      form.reset();
      setSelectedTemplate(null);
      onClose();
    } catch (error: any) {
      notifications.show({
        title: "Error",
        message: error.message || "Failed to create benchmark",
        color: "red",
      });
    }
  };

  const templateOptions = templates?.map((template) => ({
    value: template.id,
    label: `${template.name} (${template.benchmarkType})`,
  })) || [];

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="Record New Benchmark"
      size="md"
    >
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="md">
          <Select
            label="Benchmark Template"
            placeholder="Select a benchmark to record"
            data={templateOptions}
            required
            {...form.getInputProps("benchmarkTemplateId")}
          />

          <DatePickerInput
            label="Date Recorded"
            placeholder="Pick date"
            value={form.values.recordedAt}
            onChange={(value) => form.setFieldValue('recordedAt', value)}
            maxDate={new Date()}
            clearable
            error={form.errors.recordedAt}
          />

          {selectedTemplate?.benchmarkType === "Lift" && (
            <NumberInput
              label="Weight (lbs)"
              placeholder="Enter weight"
              min={1}
              required
              {...form.getInputProps("weight")}
            />
          )}

          {selectedTemplate?.benchmarkType === "Other" && (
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

          {selectedTemplate?.benchmarkType === "Other" && (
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
            <Button type="submit" loading={createBenchmark.isPending}>
              Record Benchmark
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}