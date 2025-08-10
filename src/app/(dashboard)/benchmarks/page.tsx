'use client';

import { useState, useMemo } from 'react';
import { Container, Title, Button, Group, TextInput, Select, Grid, Card, Text, ActionIcon, Menu, Loader, Alert, Table, Badge, Stack, LoadingOverlay } from '@mantine/core';
import { IconPlus, IconSearch, IconDots, IconEdit, IconTrash, IconWeight, IconTarget, IconRuler } from '@tabler/icons-react';
import { useAuth } from '@/contexts/AuthContext';
import { getUserRole } from '@/lib/user-utils';
import { getCurrentGymId } from '@/lib/utils/gymContext';
import { useBenchmarkTemplates } from '@/lib/hooks/useBenchmarkTemplates';
import { useClientBenchmarks, useDeleteClientBenchmark } from '@/lib/api/hooks';
import { notifications } from '@mantine/notifications';
import { CreateBenchmarkTemplateModal } from '@/components/benchmark/CreateBenchmarkTemplateModal';
import { EditBenchmarkTemplateModal } from '@/components/benchmark/EditBenchmarkTemplateModal';
import { DeleteBenchmarkTemplateModal } from '@/components/benchmark/DeleteBenchmarkTemplateModal';
import { CreateBenchmarkModal } from '@/components/client/CreateBenchmarkModal';
import { EditBenchmarkModal } from '@/components/client/EditBenchmarkModal';
import { DeleteBenchmarkConfirmation } from '@/components/client/DeleteBenchmarkConfirmation';
import type { BenchmarkTemplate, Benchmark } from '@ironlogic/shared';

export default function BenchmarksPage() {
  const { user } = useAuth();
  const userRole = getUserRole(user);
  const gymId = getCurrentGymId(user);
  const isClient = userRole === 'client';
  const clientId = isClient ? (user as any)?.client?.id : '';

  // Client state
  const [createBenchmarkModalOpen, setCreateBenchmarkModalOpen] = useState(false);
  const [editingBenchmark, setEditingBenchmark] = useState<Benchmark | null>(null);
  const [deletingBenchmark, setDeletingBenchmark] = useState<Benchmark | null>(null);

  // Admin state
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string | null>('all');
  const [createTemplateModalOpen, setCreateTemplateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<BenchmarkTemplate | null>(null);

  // Client hooks
  const { data: benchmarks, isLoading: benchmarksLoading, error: benchmarksError } = useClientBenchmarks(
    gymId || '', 
    clientId,
    { enabled: isClient && !!gymId && !!clientId }
  );
  const deleteBenchmark = useDeleteClientBenchmark(gymId || '', clientId);

  // Admin hooks  
  const { data: templates = [], isLoading: templatesLoading, error: templatesError } = useBenchmarkTemplates(
    { enabled: !isClient }
  );

  const filteredTemplates = useMemo(() => {
    if (!Array.isArray(templates)) return [];
    
    return templates.filter((template) => {
      const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = typeFilter === 'all' || template.benchmarkType === typeFilter;
      return matchesSearch && matchesType;
    });
  }, [templates, searchQuery, typeFilter]);

  // Client functions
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

  // Admin functions
  const handleEditTemplate = (template: BenchmarkTemplate) => {
    setSelectedTemplate(template);
    setEditModalOpen(true);
  };

  const handleDeleteTemplate = (template: BenchmarkTemplate) => {
    setSelectedTemplate(template);
    setDeleteModalOpen(true);
  };

  const getBenchmarkTypeIcon = (type: string) => {
    return type === 'Lift' ? <IconWeight size={16} /> : <IconTarget size={16} />;
  };

  const getBenchmarkTypeColor = (type: string) => {
    return type === 'Lift' ? 'blue' : 'green';
  };

  const isLoading = isClient ? benchmarksLoading : templatesLoading;
  const error = isClient ? benchmarksError : templatesError;

  if (isLoading) {
    return (
      <Container size="lg" py="xl">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
          <Loader size="lg" />
        </div>
      </Container>
    );
  }

  if (error) {
    return (
      <Container size="lg" py="xl">
        <Alert color="red">
          Error loading {isClient ? 'benchmarks' : 'benchmark templates'}. Please try again.
        </Alert>
      </Container>
    );
  }

  if (isClient) {
    // Client view - show personal benchmarks
    const hasBenchmarks = benchmarks && benchmarks.length > 0;

    return (
      <>
        <Container size="lg" py="xl">
          <Group justify="space-between" mb="xl">
            <div>
              <Title order={1}>My Benchmarks</Title>
              <Text c="gray.6" size="lg">
                Track your performance and progress over time
              </Text>
            </div>
            <Button 
              leftSection={<IconPlus size="1rem" />}
              onClick={() => setCreateBenchmarkModalOpen(true)}
            >
              Add Benchmark
            </Button>
          </Group>

          {!hasBenchmarks ? (
            <Card shadow="sm" padding="xl" radius="md" withBorder>
              <Stack gap="md" ta="center">
                <IconWeight size="3rem" color="var(--mantine-color-gray-4)" />
                <Title order={3} c="gray.7">
                  No benchmarks yet
                </Title>
                <Text c="gray.6">
                  Start tracking your performance by adding your first benchmark
                </Text>
                <Button 
                  leftSection={<IconPlus size="1rem" />}
                  onClick={() => setCreateBenchmarkModalOpen(true)}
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
        </Container>

        <CreateBenchmarkModal 
          opened={createBenchmarkModalOpen}
          onClose={() => setCreateBenchmarkModalOpen(false)}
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
      </>
    );
  }

  // Admin view - show benchmark templates
  return (
    <>
      <Container size="lg" py="xl">
        <Group justify="space-between" mb="xl">
          <Title order={1}>Benchmark Templates</Title>
          <Button
            leftSection={<IconPlus size={16} />}
            onClick={() => setCreateTemplateModalOpen(true)}
          >
            Add Template
          </Button>
        </Group>

        <Group mb="lg">
          <TextInput
            placeholder="Search templates..."
            leftSection={<IconSearch size={16} />}
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.currentTarget.value)}
            style={{ flex: 1 }}
          />
          <Select
            placeholder="Filter by type"
            value={typeFilter}
            onChange={setTypeFilter}
            data={[
              { value: 'all', label: 'All Types' },
              { value: 'Lift', label: 'Lift' },
              { value: 'Other', label: 'Other' },
            ]}
            w={200}
          />
        </Group>

        {filteredTemplates.length === 0 ? (
          <Card padding="xl" mt="xl">
            <div style={{ textAlign: 'center' }}>
              <Text size="lg" c="dimmed" mb="md">
                {searchQuery || typeFilter !== 'all' 
                  ? 'No benchmark templates match your search criteria'
                  : 'No benchmark templates yet'
                }
              </Text>
              {(!searchQuery && typeFilter === 'all') && (
                <Button
                  leftSection={<IconPlus size={16} />}
                  onClick={() => setCreateTemplateModalOpen(true)}
                >
                  Create your first template
                </Button>
              )}
            </div>
          </Card>
        ) : (
          <Grid>
            {filteredTemplates.map((template) => (
              <Grid.Col key={template.id} span={{ base: 12, sm: 6, lg: 4 }}>
                <Card shadow="sm" padding="lg" radius="md" withBorder>
                  <Group justify="space-between" mb="xs">
                    <Group gap="xs">
                      {getBenchmarkTypeIcon(template.benchmarkType)}
                      <Text fw={500} size="lg">
                        {template.name}
                      </Text>
                    </Group>
                    <Menu shadow="md" width={200}>
                      <Menu.Target>
                        <ActionIcon variant="subtle" color="gray">
                          <IconDots size={16} />
                        </ActionIcon>
                      </Menu.Target>
                      <Menu.Dropdown>
                        <Menu.Item
                          leftSection={<IconEdit size={14} />}
                          onClick={() => handleEditTemplate(template)}
                        >
                          Edit
                        </Menu.Item>
                        <Menu.Item
                          leftSection={<IconTrash size={14} />}
                          color="red"
                          onClick={() => handleDeleteTemplate(template)}
                        >
                          Delete
                        </Menu.Item>
                      </Menu.Dropdown>
                    </Menu>
                  </Group>

                  <Group mb="md">
                    <Text
                      size="xs"
                      fw={500}
                      c={getBenchmarkTypeColor(template.benchmarkType)}
                      style={{
                        backgroundColor: `var(--mantine-color-${getBenchmarkTypeColor(template.benchmarkType)}-0)`,
                        padding: '2px 8px',
                        borderRadius: '4px',
                      }}
                    >
                      {template.benchmarkType}
                    </Text>
                  </Group>

                  {template.notes && (
                    <Text size="sm" c="dimmed" mb="md">
                      {template.notes}
                    </Text>
                  )}

                  <Text size="xs" c="dimmed">
                    Created {new Date(template.createdAt).toLocaleDateString()}
                  </Text>
                </Card>
              </Grid.Col>
            ))}
          </Grid>
        )}
      </Container>

      <CreateBenchmarkTemplateModal
        opened={createTemplateModalOpen}
        onClose={() => setCreateTemplateModalOpen(false)}
      />

      {selectedTemplate && (
        <>
          <EditBenchmarkTemplateModal
            opened={editModalOpen}
            onClose={() => {
              setEditModalOpen(false);
              setSelectedTemplate(null);
            }}
            template={selectedTemplate}
          />

          <DeleteBenchmarkTemplateModal
            opened={deleteModalOpen}
            onClose={() => {
              setDeleteModalOpen(false);
              setSelectedTemplate(null);
            }}
            template={selectedTemplate}
          />
        </>
      )}
    </>
  );
}