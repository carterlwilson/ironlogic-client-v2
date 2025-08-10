"use client";

import { useState, useEffect } from "react";
import {
  Container,
  Title,
  Button,
  Table,
  Text,
  Badge,
  Group,
  Card,
  Stack,
  ActionIcon,
  Tooltip
} from "@mantine/core";
import { IconEdit, IconTrash, IconPlus } from "@tabler/icons-react";
import { useAuth } from "@/contexts/AuthContext";
import { apiClient } from "@/lib/api/client";
import { Coach } from "@/types/api";
import { AddCoachModal } from "@/components/coach/AddCoachModal";
import { EditCoachModal } from "@/components/coach/EditCoachModal";
import { DeleteCoachConfirmation } from "@/components/coach/DeleteCoachConfirmation";

export default function CoachesPage() {
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [loading, setLoading] = useState(true);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedCoach, setSelectedCoach] = useState<Coach | null>(null);
  const { user } = useAuth();

  const currentGymId = user?.gymMemberships?.[0]?.gym?.id;
  const currentUserRole = user?.gymMemberships?.[0]?.role;

  const loadCoaches = async () => {
    if (!currentGymId) return;
    
    try {
      setLoading(true);
      const coaches = await apiClient.getGymCoaches(currentGymId) as any;
      
      if (Array.isArray(coaches)) {
        setCoaches(coaches);
      } else {
        console.error("API returned unexpected format:", coaches);
      }
    } catch (error) {
      console.error("Error loading coaches:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCoaches();
  }, [currentGymId]);

  const handleCoachAdded = (newCoach: Coach) => {
    setCoaches(prev => [...prev, newCoach]);
  };

  const handleCoachUpdated = (updatedCoach: Coach) => {
    setCoaches(prev => 
      prev.map(coach => 
        coach.id === updatedCoach.id ? updatedCoach : coach
      )
    );
  };

  const handleCoachDeleted = (coachId: string) => {
    setCoaches(prev => prev.filter(coach => coach.id !== coachId));
  };

  const handleEditClick = (coach: Coach) => {
    setSelectedCoach(coach);
    setEditModalOpen(true);
  };

  const handleDeleteClick = (coach: Coach) => {
    setSelectedCoach(coach);
    setDeleteModalOpen(true);
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'owner': return 'blue';
      case 'trainer': return 'green';
      default: return 'gray';
    }
  };

  const isOwner = currentUserRole === 'owner';

  if (loading) {
    return (
      <Container size="xl" py="xl">
        <Text>Loading coaches...</Text>
      </Container>
    );
  }

  return (
    <Container size="xl" py="xl">
      <Group justify="space-between" align="center" mb="xl">
        <Title order={1}>Coaches</Title>
        {isOwner && (
          <Button
            leftSection={<IconPlus size={16} />}
            onClick={() => setAddModalOpen(true)}
          >
            Add Coach
          </Button>
        )}
      </Group>

      {coaches.length === 0 ? (
        <Card withBorder p="xl" ta="center">
          <Text size="lg" c="dimmed" mb="md">
            No coaches found
          </Text>
          <Text c="dimmed">
            There are no trainers or owners in this gym yet.
          </Text>
        </Card>
      ) : (
        <Card withBorder>
          <Table>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Name</Table.Th>
                <Table.Th>Email</Table.Th>
                <Table.Th>Role</Table.Th>
                {isOwner && <Table.Th>Actions</Table.Th>}
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {coaches.map((coach) => (
                <Table.Tr key={coach.id}>
                  <Table.Td>
                    <Text fw={500}>{coach.name}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Text c="dimmed">{coach.email}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Badge 
                      color={getRoleColor(coach.role)} 
                      variant="light"
                      tt="capitalize"
                    >
                      {coach.role}
                    </Badge>
                  </Table.Td>
                  {isOwner && (
                    <Table.Td>
                      <Group gap="xs">
                        <Tooltip label="Edit Coach">
                          <ActionIcon
                            variant="light"
                            color="orange"
                            onClick={() => handleEditClick(coach)}
                          >
                            <IconEdit size={16} />
                          </ActionIcon>
                        </Tooltip>
                        <Tooltip label="Remove Coach">
                          <ActionIcon
                            variant="light"
                            color="red"
                            onClick={() => handleDeleteClick(coach)}
                          >
                            <IconTrash size={16} />
                          </ActionIcon>
                        </Tooltip>
                      </Group>
                    </Table.Td>
                  )}
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Card>
      )}

      <AddCoachModal
        opened={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onCoachAdded={handleCoachAdded}
      />

      <EditCoachModal
        opened={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          setSelectedCoach(null);
        }}
        onCoachUpdated={handleCoachUpdated}
        coach={selectedCoach}
      />

      <DeleteCoachConfirmation
        opened={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setSelectedCoach(null);
        }}
        onCoachDeleted={handleCoachDeleted}
        coach={selectedCoach}
      />
    </Container>
  );
}