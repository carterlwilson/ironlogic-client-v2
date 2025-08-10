"use client";

import { Modal, Text, Button, Group, Stack, Alert } from "@mantine/core";
import { IconAlertTriangle } from "@tabler/icons-react";
import type { Benchmark } from "@ironlogic/shared";

interface DeleteBenchmarkConfirmationProps {
  opened: boolean;
  onClose: () => void;
  onConfirm: () => void;
  benchmark: Benchmark;
  loading?: boolean;
}

export function DeleteBenchmarkConfirmation({
  opened,
  onClose,
  onConfirm,
  benchmark,
  loading = false,
}: DeleteBenchmarkConfirmationProps) {
  const formatBenchmarkValue = () => {
    if (benchmark.type === "Lift") {
      return benchmark.weight ? `${benchmark.weight} lbs` : "No weight recorded";
    } else {
      if (benchmark.value && benchmark.unit) {
        return `${benchmark.value} ${benchmark.unit}`;
      }
      return benchmark.measurementNotes || "No measurement";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="Delete Benchmark"
      size="sm"
      centered
    >
      <Stack gap="md">
        <Alert icon={<IconAlertTriangle size="1rem" />} color="orange">
          This action cannot be undone.
        </Alert>
        
        <Text>
          Are you sure you want to delete the{" "}
          <strong>{benchmark.name}</strong> benchmark?
        </Text>
        
        <Stack gap="xs" pl="md">
          <Text size="sm" c="dimmed">
            <strong>Value:</strong> {formatBenchmarkValue()}
          </Text>
          <Text size="sm" c="dimmed">
            <strong>Recorded:</strong> {formatDate(benchmark.recordedAt)}
          </Text>
          {benchmark.notes && (
            <Text size="sm" c="dimmed">
              <strong>Notes:</strong> {benchmark.notes}
            </Text>
          )}
        </Stack>

        <Group justify="flex-end" mt="md">
          <Button variant="subtle" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button 
            color="red" 
            onClick={onConfirm} 
            loading={loading}
          >
            Delete Benchmark
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}