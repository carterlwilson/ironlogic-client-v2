'use client';

import { useState, useMemo } from 'react';
import { Container, Title, Button, Group, TextInput, Select, Grid, Card, Text, ActionIcon, Menu, Loader, Alert, Badge, Tabs } from '@mantine/core';
import { IconPlus, IconSearch, IconDots, IconEdit, IconTrash, IconUsers, IconTemplate, IconBook, IconCopy } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import { usePrograms, useDeleteProgram, useAssignProgram } from '@/lib/hooks/usePrograms';
import { useAuth } from '@/contexts/AuthContext';
import { CreateProgramModal } from '@/components/program/CreateProgramModal';
import { DeleteProgramModal } from '@/components/program/DeleteProgramModal';
import { AssignProgramModal } from '@/components/program/AssignProgramModal';
import type { Program } from '@ironlogic/shared';

export default function ProgramsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<string | null>('templates');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState<Program | null>(null);

  const gymId = user?.gymMemberships?.[0]?.gym?.id;
  const isTemplate = activeTab === 'templates';

  const { data: programs = [], isLoading, error } = usePrograms(gymId || '', isTemplate);

  const filteredPrograms = useMemo(() => {
    if (!Array.isArray(programs)) return [];
    
    return programs.filter((program) => {
      const matchesSearch = program.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSearch;
    });
  }, [programs, searchQuery]);

  const handleEdit = (program: Program) => {
    router.push(`/programs/builder/${program.id}`);
  };

  const handleDelete = (program: Program) => {
    setSelectedProgram(program);
    setDeleteModalOpen(true);
  };

  const handleAssign = (program: Program) => {
    setSelectedProgram(program);
    setAssignModalOpen(true);
  };

  const handleCreateNew = () => {
    router.push('/programs/builder/new');
  };

  if (!gymId) {
    return (
      <Container size="lg" py="xl">
        <Alert color="yellow">
          Please select a gym to view programs.
        </Alert>
      </Container>
    );
  }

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
          Error loading programs. Please try again.
        </Alert>
      </Container>
    );
  }

  return (
    <>
      <Container size="lg" py="xl">
        <Group justify="space-between" mb="xl">
          <div>
            <Title order={1}>Programs</Title>
            <Text c="dimmed" size="lg">
              Create and manage workout programs and training templates
            </Text>
          </div>
          <Button
            leftSection={<IconPlus size={16} />}
            onClick={handleCreateNew}
            size="lg"
          >
            Program Builder
          </Button>
        </Group>

        <Tabs value={activeTab} onChange={setActiveTab} mb="lg">
          <Tabs.List>
            <Tabs.Tab value="templates" leftSection={<IconTemplate size={16} />}>
              Templates
            </Tabs.Tab>
            <Tabs.Tab value="assigned" leftSection={<IconUsers size={16} />}>
              Assigned Programs
            </Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="templates" pt="lg">
            <Group mb="lg">
              <TextInput
                placeholder="Search templates..."
                leftSection={<IconSearch size={16} />}
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.currentTarget.value)}
                style={{ flex: 1 }}
              />
            </Group>

            {filteredPrograms.length === 0 ? (
              <Card padding="xl" mt="xl">
                <div style={{ textAlign: 'center' }}>
                  <IconBook size="3rem" color="var(--mantine-color-gray-4)" />
                  <Text size="lg" c="dimmed" mb="md" mt="md">
                    {searchQuery 
                      ? 'No program templates match your search'
                      : 'No program templates yet'
                    }
                  </Text>
                  {!searchQuery && (
                    <Button
                      leftSection={<IconPlus size={16} />}
                      onClick={handleCreateNew}
                    >
                      Create your first program template
                    </Button>
                  )}
                </div>
              </Card>
            ) : (
              <Grid>
                {filteredPrograms.map((program) => (
                  <Grid.Col key={program.id} span={{ base: 12, sm: 6, lg: 4 }}>
                    <Card shadow="sm" padding="lg" radius="md" withBorder>
                      <Group justify="space-between" mb="xs">
                        <Text fw={500} size="lg">
                          {program.name}
                        </Text>
                        <Menu shadow="md" width={200}>
                          <Menu.Target>
                            <ActionIcon variant="subtle" color="gray">
                              <IconDots size={16} />
                            </ActionIcon>
                          </Menu.Target>
                          <Menu.Dropdown>
                            <Menu.Item
                              leftSection={<IconEdit size={14} />}
                              onClick={() => handleEdit(program)}
                            >
                              Edit in Builder
                            </Menu.Item>
                            <Menu.Item
                              leftSection={<IconCopy size={14} />}
                              onClick={() => handleAssign(program)}
                            >
                              Assign to Client
                            </Menu.Item>
                            <Menu.Item
                              leftSection={<IconTrash size={14} />}
                              color="red"
                              onClick={() => handleDelete(program)}
                            >
                              Delete
                            </Menu.Item>
                          </Menu.Dropdown>
                        </Menu>
                      </Group>

                      <Group mb="md">
                        <Badge color="blue" variant="light">
                          Template
                        </Badge>
                        <Badge color="gray" variant="light">
                          {program.blocks.length} Block{program.blocks.length !== 1 ? 's' : ''}
                        </Badge>
                      </Group>

                      <Text size="xs" c="dimmed">
                        Created {new Date(program.createdAt).toLocaleDateString()}
                      </Text>
                    </Card>
                  </Grid.Col>
                ))}
              </Grid>
            )}
          </Tabs.Panel>

          <Tabs.Panel value="assigned" pt="lg">
            <Group mb="lg">
              <TextInput
                placeholder="Search assigned programs..."
                leftSection={<IconSearch size={16} />}
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.currentTarget.value)}
                style={{ flex: 1 }}
              />
            </Group>

            {filteredPrograms.length === 0 ? (
              <Card padding="xl" mt="xl">
                <div style={{ textAlign: 'center' }}>
                  <IconUsers size="3rem" color="var(--mantine-color-gray-4)" />
                  <Text size="lg" c="dimmed" mb="md" mt="md">
                    {searchQuery 
                      ? 'No assigned programs match your search'
                      : 'No programs assigned to clients yet'
                    }
                  </Text>
                  <Text size="sm" c="dimmed">
                    Create templates and assign them to clients to track their progress
                  </Text>
                </div>
              </Card>
            ) : (
              <Grid>
                {filteredPrograms.map((program) => (
                  <Grid.Col key={program.id} span={{ base: 12, sm: 6, lg: 4 }}>
                    <Card shadow="sm" padding="lg" radius="md" withBorder>
                      <Group justify="space-between" mb="xs">
                        <Text fw={500} size="lg">
                          {program.name}
                        </Text>
                        <Menu shadow="md" width={200}>
                          <Menu.Target>
                            <ActionIcon variant="subtle" color="gray">
                              <IconDots size={16} />
                            </ActionIcon>
                          </Menu.Target>
                          <Menu.Dropdown>
                            <Menu.Item
                              leftSection={<IconEdit size={14} />}
                              onClick={() => handleEdit(program)}
                            >
                              Edit Program
                            </Menu.Item>
                            <Menu.Item
                              leftSection={<IconTrash size={14} />}
                              color="red"
                              onClick={() => handleDelete(program)}
                            >
                              Delete
                            </Menu.Item>
                          </Menu.Dropdown>
                        </Menu>
                      </Group>

                      <Group mb="md">
                        <Badge color="green" variant="light">
                          Assigned
                        </Badge>
                        <Badge color="gray" variant="light">
                          {program.blocks.length} Block{program.blocks.length !== 1 ? 's' : ''}
                        </Badge>
                      </Group>

                      <Text size="xs" c="dimmed">
                        Assigned {new Date(program.createdAt).toLocaleDateString()}
                      </Text>
                    </Card>
                  </Grid.Col>
                ))}
              </Grid>
            )}
          </Tabs.Panel>
        </Tabs>
      </Container>

      <CreateProgramModal
        opened={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
      />

      {selectedProgram && (
        <>
          <DeleteProgramModal
            opened={deleteModalOpen}
            onClose={() => {
              setDeleteModalOpen(false);
              setSelectedProgram(null);
            }}
            program={selectedProgram}
          />

          <AssignProgramModal
            opened={assignModalOpen}
            onClose={() => {
              setAssignModalOpen(false);
              setSelectedProgram(null);
            }}
            program={selectedProgram}
          />
        </>
      )}
    </>
  );
}