"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import {
  Title,
  Text,
  Stack,
  Table,
  Button,
  Badge,
  ActionIcon,
  Group,
  Card,
  LoadingOverlay,
  Alert,
  Breadcrumbs,
  Anchor
} from "@mantine/core";
import {
  IconPlus,
  IconEdit,
  IconTrash,
  IconArrowLeft,
  IconAlertCircle,
  IconWeight,
  IconRuler
} from "@tabler/icons-react";
import Link from "next/link";
import { useCurrentUser, useClient, useClientBenchmarks, useDeleteClientBenchmark } from "@/lib/api/hooks";
import { notifications } from "@mantine/notifications";
import { CreateBenchmarkModal } from "@/components/client/CreateBenchmarkModal";
import { EditBenchmarkModal } from "@/components/client/EditBenchmarkModal";
import { DeleteBenchmarkConfirmation } from "@/components/client/DeleteBenchmarkConfirmation";
import { getCurrentGymId } from "@/lib/utils/gymContext";
import type { Benchmark } from "@ironlogic/shared";

export default function ClientBenchmarksPage() {
  const params = useParams();
  const clientId = params.clientId as string;
  
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editingBenchmark, setEditingBenchmark] = useState<Benchmark | null>(null);
  const [deletingBenchmark, setDeletingBenchmark] = useState<Benchmark | null>(null);

  const { data: currentUser, isLoading: userLoading } = useCurrentUser();
  const gymId = getCurrentGymId(currentUser);
  
  const { data: client, isLoading: clientLoading } = useClient(gymId || "", clientId);
  const { data: benchmarks, isLoading: benchmarksLoading, error } = useClientBenchmarks(gymId || "", clientId);
  const deleteBenchmark = useDeleteClientBenchmark(gymId || "", clientId);

  const handleDeleteBenchmark = async () => {
    if (!deletingBenchmark) return;
    
    try {
      await deleteBenchmark.mutateAsync(deletingBenchmark.id);
      notifications.show({
        title: "Benchmark deleted",
        message: `${deletingBenchmark.name} benchmark has been removed`,
        color: "green",
      });
      setDeletingBenchmark(null);
    } catch (error: any) {
      notifications.show({
        title: "Error",
        message: error.message || "Failed to delete benchmark",
        color: "red",
      });
    }
  };

  const formatBenchmarkValue = (benchmark: Benchmark) => {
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

  if (userLoading || clientLoading || benchmarksLoading) {
    return (
      <Card shadow="sm" padding="xl" radius="md" withBorder style={{ position: 'relative', minHeight: 200 }}>
        <LoadingOverlay visible />
      </Card>
    );
  }

  if (error) {
    return (
      <Stack gap="xl">
        <Breadcrumbs>
          <Anchor component={Link} href="/clients">
            Clients
          </Anchor>
          <Text>Benchmarks</Text>
        </Breadcrumbs>

        <Alert icon={<IconAlertCircle size="1rem" />} title="Error loading benchmarks" color="red">
          {error instanceof Error ? error.message : "An unknown error occurred"}
        </Alert>
      </Stack>
    );
  }

  if (!gymId || !client) {
    return (
      <Stack gap="xl">
        <Breadcrumbs>
          <Anchor component={Link} href="/clients">
            Clients
          </Anchor>
          <Text>Benchmarks</Text>
        </Breadcrumbs>

        <Alert icon={<IconAlertCircle size="1rem" />} title="Client not found" color="orange">
          The requested client could not be found.
        </Alert>
      </Stack>
    );
  }

  const hasBenchmarks = benchmarks && benchmarks.length > 0;

  return (
    <Stack gap="xl">
      <Stack gap="sm">
        <Breadcrumbs>
          <Anchor component={Link} href="/clients">
            Clients
          </Anchor>
          <Text>{client.firstName} {client.lastName}</Text>
          <Text>Benchmarks</Text>
        </Breadcrumbs>

        <Group justify="space-between" align="center">
          <div>
            <Title order={1} size="h2" c="gray.8">
              {client.firstName} {client.lastName} - Benchmarks
            </Title>
            <Text c="gray.6" size="lg">
              Track performance benchmarks and progress over time
            </Text>
          </div>
          <Group>
            <Button
              variant="subtle"
              leftSection={<IconArrowLeft size="1rem" />}
              component={Link}
              href="/clients"
            >
              Back to Clients
            </Button>
            <Button 
              leftSection={<IconPlus size="1rem" />}
              onClick={() => setCreateModalOpen(true)}
            >
              Add Benchmark
            </Button>
          </Group>
        </Group>
      </Stack>

      {!hasBenchmarks ? (
        <Card shadow="sm" padding="xl" radius="md" withBorder>
          <Stack gap="md" ta="center">
            <IconWeight size="3rem" color="var(--mantine-color-gray-4)" />
            <Title order={3} c="gray.7">
              No benchmarks yet
            </Title>
            <Text c="gray.6">
              Start tracking {client.firstName}'s performance by adding their first benchmark
            </Text>
            <Button 
              leftSection={<IconPlus size="1rem" />}
              onClick={() => setCreateModalOpen(true)}
              variant="light"
            >
              Add First Benchmark
            </Button>
          </Stack>
        </Card>
      ) : (
        <Card shadow="sm" padding="lg" radius="md" withBorder>
          <Table.ScrollContainer minWidth={700}>
            <Table highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Benchmark</Table.Th>
                  <Table.Th>Type</Table.Th>
                  <Table.Th>Value</Table.Th>
                  <Table.Th>Date Recorded</Table.Th>
                  <Table.Th>Notes</Table.Th>
                  <Table.Th>Actions</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {benchmarks?.map((benchmark: Benchmark) => (
                  <Table.Tr key={benchmark.id}>
                    <Table.Td>{benchmark.name}</Table.Td>
                    <Table.Td>
                      <Badge 
                        color={benchmark.type === "Lift" ? "blue" : "green"} 
                        variant="light"
                        leftSection={benchmark.type === "Lift" ? <IconWeight size="0.8rem" /> : <IconRuler size="0.8rem" />}
                      >
                        {benchmark.type}
                      </Badge>
                    </Table.Td>
                    <Table.Td>{formatBenchmarkValue(benchmark)}</Table.Td>
                    <Table.Td>{formatDate(benchmark.recordedAt)}</Table.Td>
                    <Table.Td>{benchmark.notes || "—"}</Table.Td>
                    <Table.Td>
                      <Group gap="xs">
                        <ActionIcon
                          variant="subtle"
                          color="blue"
                          onClick={() => setEditingBenchmark(benchmark)}
                        >
                          <IconEdit size="1rem" />
                        </ActionIcon>
                        <ActionIcon
                          variant="subtle"
                          color="red"
                          onClick={() => setDeletingBenchmark(benchmark)}
                        >
                          <IconTrash size="1rem" />
                        </ActionIcon>
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        </Card>
      )}

      <CreateBenchmarkModal 
        opened={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        gymId={gymId}
        clientId={clientId}
      />

      {editingBenchmark && (
        <EditBenchmarkModal 
          opened={!!editingBenchmark}
          onClose={() => setEditingBenchmark(null)}
          benchmark={editingBenchmark}
          gymId={gymId}
          clientId={clientId}
        />
      )}

      {deletingBenchmark && (
        <DeleteBenchmarkConfirmation 
          opened={!!deletingBenchmark}
          onClose={() => setDeletingBenchmark(null)}
          onConfirm={handleDeleteBenchmark}
          benchmark={deletingBenchmark}
          loading={deleteBenchmark.isPending}
        />
      )}
    </Stack>
  );
}