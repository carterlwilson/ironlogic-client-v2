"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
  Alert
} from "@mantine/core";
import { 
  IconPlus, 
  IconEdit, 
  IconTrash, 
  IconChartBar, 
  IconUsers,
  IconAlertCircle,
  IconPlayerPlay,
  IconRefresh 
} from "@tabler/icons-react";
import { useCurrentUser } from "@/lib/api/hooks";
import { useGymClients, useDeleteClient } from "@/lib/api/hooks";
import { apiClient } from "@/lib/api/client";
import { notifications } from "@mantine/notifications";
import { CreateClientModal } from "@/components/client/CreateClientModal";
import { EditClientModal } from "@/components/client/EditClientModal";
import { DeleteClientConfirmation } from "@/components/client/DeleteClientConfirmation";
import { getCurrentGymId } from "@/lib/utils/gymContext";
import type { Client } from "@ironlogic/shared";

export default function ClientsPage() {
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [deletingClient, setDeletingClient] = useState<Client | null>(null);
  const router = useRouter();

  const { data: currentUser, isLoading: userLoading } = useCurrentUser();
  const gymId = getCurrentGymId(currentUser);
  
  const { data: clients, isLoading: clientsLoading, error } = useGymClients(gymId || "");
  const deleteClient = useDeleteClient(gymId || "");

  const formatProgression = (client: Client) => {
    if (!client.programId) return "No program";
    return `Block ${client.currentBlock + 1}, Week ${client.currentWeek + 1}`;
  };

  const handleAdvanceClient = async (clientId: string, blocks: number = 0, weeks: number = 1) => {
    if (!gymId) return;
    
    try {
      await apiClient.advanceClientProgress(gymId, clientId, { blocks, weeks });
      
      // Refresh the clients list to show updated progression
      window.location.reload(); // Simple refresh for now
      
      notifications.show({
        title: "Success",
        message: `Client progression advanced by ${weeks} week(s)`,
        color: "green",
      });
    } catch (error) {
      console.error("Error advancing client progression:", error);
      notifications.show({
        title: "Error", 
        message: "Failed to advance client progression",
        color: "red",
      });
    }
  };

  const handleBulkAdvance = async () => {
    if (!gymId) return;
    
    try {
      await apiClient.bulkAdvanceClients(gymId, { weeks: 1 });
      
      // Refresh the clients list to show updated progression
      window.location.reload(); // Simple refresh for now
      
      notifications.show({
        title: "Success",
        message: "All clients advanced by 1 week",
        color: "green",
      });
    } catch (error) {
      console.error("Error advancing all clients:", error);
      notifications.show({
        title: "Error", 
        message: "Failed to advance all clients",
        color: "red",
      });
    }
  };

  const handleDeleteClient = async () => {
    if (!deletingClient) return;
    
    try {
      await deleteClient.mutateAsync(deletingClient.id);
      notifications.show({
        title: "Client deleted",
        message: `${deletingClient.firstName} ${deletingClient.lastName} has been deleted and their account deactivated`,
        color: "green",
      });
      setDeletingClient(null);
    } catch (error: any) {
      notifications.show({
        title: "Error",
        message: error.message || "Failed to delete client",
        color: "red",
      });
    }
  };

  const formatMembershipStatus = (status: string) => {
    const colors = {
      active: "green",
      inactive: "gray",
      suspended: "yellow"
    };
    return (
      <Badge color={colors[status as keyof typeof colors] || "gray"} variant="light">
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  if (userLoading || clientsLoading) {
    return (
      <Card shadow="sm" padding="xl" radius="md" withBorder style={{ position: 'relative', minHeight: 200 }}>
        <LoadingOverlay visible />
      </Card>
    );
  }

  if (error) {
    return (
      <Stack gap="xl">
        <Stack gap="sm">
          <Title order={1} size="h2" c="gray.8">
            Clients
          </Title>
          <Text c="gray.6" size="lg">
            Manage your gym clients and their memberships
          </Text>
        </Stack>

        <Alert icon={<IconAlertCircle size="1rem" />} title="Error loading clients" color="red">
          {error instanceof Error ? error.message : "An unknown error occurred"}
        </Alert>
      </Stack>
    );
  }

  if (!gymId) {
    return (
      <Stack gap="xl">
        <Stack gap="sm">
          <Title order={1} size="h2" c="gray.8">
            Clients
          </Title>
          <Text c="gray.6" size="lg">
            Please select a gym to manage clients
          </Text>
        </Stack>
      </Stack>
    );
  }

  const hasClients = clients && clients.length > 0;

  return (
    <Stack gap="xl">
      <Stack gap="sm">
        <Group justify="space-between" align="center">
          <div>
            <Title order={1} size="h2" c="gray.8">
              Clients
            </Title>
            <Text c="gray.6" size="lg">
              Manage your gym clients and their memberships
            </Text>
          </div>
          <Group gap="sm">
            {hasClients && process.env.NODE_ENV === 'development' && (
              <Button 
                leftSection={<IconRefresh size="1rem" />}
                onClick={handleBulkAdvance}
                variant="outline"
                color="orange"
              >
                Advance All (1 week)
              </Button>
            )}
            <Button 
              leftSection={<IconPlus size="1rem" />}
              onClick={() => setCreateModalOpen(true)}
            >
              Add Client
            </Button>
          </Group>
        </Group>
      </Stack>

      {!hasClients ? (
        <Card shadow="sm" padding="xl" radius="md" withBorder>
          <Stack gap="md" ta="center">
            <IconUsers size="3rem" color="var(--mantine-color-gray-4)" />
            <Title order={3} c="gray.7">
              No clients yet
            </Title>
            <Text c="gray.6">
              Start by adding your first client to the gym
            </Text>
            <Button 
              leftSection={<IconPlus size="1rem" />}
              onClick={() => setCreateModalOpen(true)}
              variant="light"
            >
              Add First Client
            </Button>
          </Stack>
        </Card>
      ) : (
        <Card shadow="sm" padding="lg" radius="md" withBorder>
          <Table.ScrollContainer minWidth={800}>
            <Table highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Name</Table.Th>
                  <Table.Th>Email</Table.Th>
                  <Table.Th>Program</Table.Th>
                  <Table.Th>Progression</Table.Th>
                  <Table.Th>Weight</Table.Th>
                  <Table.Th>Status</Table.Th>
                  <Table.Th>Actions</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {clients?.map((client: Client) => (
                  <Table.Tr key={client.id}>
                    <Table.Td>{client.firstName} {client.lastName}</Table.Td>
                    <Table.Td>{client.email}</Table.Td>
                    <Table.Td>
                      {client.programId ? client.programId.name : "No program assigned"}
                    </Table.Td>
                    <Table.Td>
                      <Group gap="xs">
                        <Text size="sm">{formatProgression(client)}</Text>
                        {client.programId && (
                          <ActionIcon
                            variant="subtle"
                            color="green"
                            size="sm"
                            title="Advance 1 week"
                            onClick={() => handleAdvanceClient(client.id, 0, 1)}
                          >
                            <IconPlayerPlay size="0.8rem" />
                          </ActionIcon>
                        )}
                      </Group>
                    </Table.Td>
                    <Table.Td>{client.weight ? `${client.weight} lbs` : "Not set"}</Table.Td>
                    <Table.Td>{formatMembershipStatus(client.membershipStatus)}</Table.Td>
                    <Table.Td>
                      <Group gap="xs">
                        <ActionIcon
                          variant="subtle"
                          color="blue"
                          onClick={() => setEditingClient(client)}
                        >
                          <IconEdit size="1rem" />
                        </ActionIcon>
                        <ActionIcon
                          variant="subtle"
                          color="green"
                          onClick={() => {
                            console.log('Navigating to:', `/clients/${client.id}/benchmarks`);
                            router.push(`/clients/${client.id}/benchmarks`);
                          }}
                        >
                          <IconChartBar size="1rem" />
                        </ActionIcon>
                        <ActionIcon
                          variant="subtle"
                          color="red"
                          onClick={() => setDeletingClient(client)}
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

      <CreateClientModal 
        opened={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        gymId={gymId}
      />

      {editingClient && (
        <EditClientModal 
          opened={!!editingClient}
          onClose={() => setEditingClient(null)}
          client={editingClient}
          gymId={gymId}
        />
      )}

      {deletingClient && (
        <DeleteClientConfirmation 
          opened={!!deletingClient}
          onClose={() => setDeletingClient(null)}
          onConfirm={handleDeleteClient}
          client={deletingClient}
          loading={deleteClient.isPending}
        />
      )}
    </Stack>
  );
}