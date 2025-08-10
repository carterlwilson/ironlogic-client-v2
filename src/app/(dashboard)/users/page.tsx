"use client";

import { useState, useEffect } from 'react';
import {
  Title,
  Text,
  Stack,
  Group,
  Button,
  Table,
  TextInput,
  Select,
  Pagination,
  Badge,
  ActionIcon,
  LoadingOverlay,
  Alert,
  Paper,
  Flex
} from '@mantine/core';
import {
  IconUsers,
  IconPlus,
  IconSearch,
  IconEdit,
  IconTrash,
  IconAlertCircle
} from '@tabler/icons-react';
import { useDebouncedValue } from '@mantine/hooks';
import { adminApi } from '@/lib/admin-api';
import { UserListItem, UserSearchParams } from '@ironlogic/shared';
import { CreateUserModal } from '@/components/user/CreateUserModal';
import { EditUserModal } from '@/components/user/EditUserModal';
import { DeleteUserConfirmation } from '@/components/user/DeleteUserConfirmation';

export default function UsersPage() {
  const [users, setUsers] = useState<UserListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  
  // Search and filter states
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebouncedValue(search, 300);
  const [sortBy, setSortBy] = useState<'name' | 'email' | 'role' | 'createdAt' | 'gymName'>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [roleFilter, setRoleFilter] = useState<string>('');
  const [activeFilter, setActiveFilter] = useState<string>('');

  // Modal states
  const [createModalOpened, setCreateModalOpened] = useState(false);
  const [editModalOpened, setEditModalOpened] = useState(false);
  const [deleteModalOpened, setDeleteModalOpened] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserListItem | null>(null);

  // Available gyms for filtering
  const [gyms, setGyms] = useState<Array<{ id: string; name: string }>>([]);

  useEffect(() => {
    loadGyms();
  }, []);

  useEffect(() => {
    loadUsers();
  }, [currentPage, debouncedSearch, sortBy, sortOrder, roleFilter, activeFilter]);

  const loadGyms = async () => {
    try {
      const response = await adminApi.getGymsForDropdown();
      setGyms(response.data);
    } catch (err) {
      console.error('Failed to load gyms:', err);
    }
  };

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError(null);

      const params: UserSearchParams = {
        page: currentPage,
        limit: 20,
        search: debouncedSearch,
        sortBy,
        sortOrder,
        ...(roleFilter && { role: roleFilter as 'admin' | 'user' }),
        ...(activeFilter && { isActive: activeFilter === 'true' })
      };

      const response = await adminApi.getUsers(params);
      setUsers(response.data);
      setTotalPages(response.totalPages);
      setTotalCount(response.totalCount);
    } catch (err) {
      console.error('Failed to load users:', err);
      setError(err instanceof Error ? err.message : 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (column: typeof sortBy) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
  };

  const handleEdit = (user: UserListItem) => {
    setSelectedUser(user);
    setEditModalOpened(true);
  };

  const handleDelete = (user: UserListItem) => {
    setSelectedUser(user);
    setDeleteModalOpened(true);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (loading && users.length === 0) {
    return <LoadingOverlay visible />;
  }

  return (
    <Stack gap="xl">
      {/* Header */}
      <Group justify="space-between" align="flex-end">
        <Stack gap="xs">
          <Title order={1} size="h2" c="gray.8">
            Users
          </Title>
          <Text c="gray.6" size="lg">
            Manage user accounts, roles, and gym memberships
          </Text>
        </Stack>
        
        <Button 
          leftSection={<IconPlus size="1rem" />}
          color="forest"
          onClick={() => setCreateModalOpened(true)}
        >
          Add New User
        </Button>
      </Group>

      {/* Error State */}
      {error && (
        <Alert 
          icon={<IconAlertCircle size="1rem" />} 
          title="Error Loading Users" 
          color="red"
          variant="light"
        >
          {error}
          <Button 
            size="xs" 
            variant="light" 
            color="red" 
            mt="sm"
            onClick={loadUsers}
          >
            Try Again
          </Button>
        </Alert>
      )}

      {/* Search and Filters */}
      <Paper p="md" shadow="sm">
        <Stack gap="md">
          <Group grow>
            <TextInput
              placeholder="Search users by name or email..."
              leftSection={<IconSearch size="1rem" />}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </Group>
          
          <Group>
            <Select
              placeholder="Filter by role"
              data={[
                { value: '', label: 'All roles' },
                { value: 'admin', label: 'Admin' },
                { value: 'user', label: 'User' }
              ]}
              value={roleFilter}
              onChange={(value) => setRoleFilter(value || '')}
              clearable
            />
            
            <Select
              placeholder="Filter by status"
              data={[
                { value: '', label: 'All statuses' },
                { value: 'true', label: 'Active' },
                { value: 'false', label: 'Inactive' }
              ]}
              value={activeFilter}
              onChange={(value) => setActiveFilter(value || '')}
              clearable
            />
          </Group>
        </Stack>
      </Paper>

      {/* Users Table */}
      <Paper shadow="sm">
        <Table.ScrollContainer minWidth={800}>
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th 
                  style={{ cursor: 'pointer' }}
                  onClick={() => handleSort('name')}
                >
                  Name {sortBy === 'name' && (sortOrder === 'asc' ? '↑' : '↓')}
                </Table.Th>
                <Table.Th 
                  style={{ cursor: 'pointer' }}
                  onClick={() => handleSort('email')}
                >
                  Email {sortBy === 'email' && (sortOrder === 'asc' ? '↑' : '↓')}
                </Table.Th>
                <Table.Th 
                  style={{ cursor: 'pointer' }}
                  onClick={() => handleSort('role')}
                >
                  Role {sortBy === 'role' && (sortOrder === 'asc' ? '↑' : '↓')}
                </Table.Th>
                <Table.Th 
                  style={{ cursor: 'pointer' }}
                  onClick={() => handleSort('gymName')}
                >
                  Gym {sortBy === 'gymName' && (sortOrder === 'asc' ? '↑' : '↓')}
                </Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th 
                  style={{ cursor: 'pointer' }}
                  onClick={() => handleSort('createdAt')}
                >
                  Created {sortBy === 'createdAt' && (sortOrder === 'asc' ? '↑' : '↓')}
                </Table.Th>
                <Table.Th>Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {users.map((user) => (
                <Table.Tr key={user.id}>
                  <Table.Td>{user.name}</Table.Td>
                  <Table.Td>{user.email}</Table.Td>
                  <Table.Td>
                    <Badge 
                      color={user.role === 'admin' ? 'red' : 'blue'}
                      variant="light"
                    >
                      {user.role}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    {user.gymMembership ? (
                      <Stack gap={2}>
                        <Text size="sm">{user.gymMembership.gymName}</Text>
                        <Badge 
                          size="xs" 
                          color={
                            user.gymMembership.role === 'owner' ? 'orange' :
                            user.gymMembership.role === 'trainer' ? 'green' : 'gray'
                          }
                        >
                          {user.gymMembership.role}
                        </Badge>
                      </Stack>
                    ) : (
                      <Text size="sm" c="gray.5">No gym</Text>
                    )}
                  </Table.Td>
                  <Table.Td>
                    <Badge 
                      color={user.isActive ? 'green' : 'red'}
                      variant="light"
                    >
                      {user.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </Table.Td>
                  <Table.Td>{formatDate(user.createdAt)}</Table.Td>
                  <Table.Td>
                    <Group gap="xs">
                      <ActionIcon
                        variant="light"
                        color="blue"
                        onClick={() => handleEdit(user)}
                      >
                        <IconEdit size="1rem" />
                      </ActionIcon>
                      <ActionIcon
                        variant="light"
                        color="red"
                        onClick={() => handleDelete(user)}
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

        {users.length === 0 && !loading && (
          <Stack align="center" p="xl" gap="md">
            <IconUsers size={48} color="gray" />
            <Text size="lg" c="gray.6">No users found</Text>
            <Text size="sm" c="gray.5">
              {search || roleFilter || activeFilter 
                ? 'Try adjusting your search or filters'
                : 'Create your first user to get started'
              }
            </Text>
          </Stack>
        )}
      </Paper>

      {/* Pagination */}
      {totalPages > 1 && (
        <Flex justify="space-between" align="center">
          <Text size="sm" c="gray.6">
            Showing {users.length} of {totalCount} users
          </Text>
          <Pagination
            value={currentPage}
            onChange={setCurrentPage}
            total={totalPages}
            size="sm"
          />
        </Flex>
      )}

      {/* Modals */}
      <CreateUserModal
        opened={createModalOpened}
        onClose={() => setCreateModalOpened(false)}
        onSuccess={loadUsers}
        gyms={gyms}
      />

      {selectedUser && (
        <>
          <EditUserModal
            opened={editModalOpened}
            onClose={() => {
              setEditModalOpened(false);
              setSelectedUser(null);
            }}
            onSuccess={loadUsers}
            user={selectedUser}
            gyms={gyms}
          />

          <DeleteUserConfirmation
            opened={deleteModalOpened}
            onClose={() => {
              setDeleteModalOpened(false);
              setSelectedUser(null);
            }}
            onSuccess={loadUsers}
            user={selectedUser}
          />
        </>
      )}

      {loading && <LoadingOverlay visible />}
    </Stack>
  );
}