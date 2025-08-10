import { Card, Text, Badge, Group, Stack, ActionIcon, Tooltip } from '@mantine/core';
import { IconBuilding, IconUsers, IconMapPin, IconEdit, IconMail, IconPhone } from '@tabler/icons-react';
import { GymListItem } from '@/types/admin';
import Link from 'next/link';

interface GymCardProps {
  gym: GymListItem;
}

export function GymCard({ gym }: GymCardProps) {
  const createdDate = new Date(gym.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });

  return (
    <Card shadow="sm" padding="lg" radius="md" withBorder>
      <Stack gap="md">
        {/* Header */}
        <Group justify="space-between" align="flex-start">
          <Stack gap="xs" style={{ flex: 1 }}>
            <Group gap="xs" align="center">
              <IconBuilding size="1.2rem" color="var(--mantine-color-forest-6)" />
              <Text fw={600} size="lg" c="gray.8">
                {gym.name}
              </Text>
            </Group>
            
            <Group gap="xs" align="center">
              <IconMapPin size="1rem" color="var(--mantine-color-gray-6)" />
              <Text size="sm" c="gray.6" lineClamp={1}>
                {gym.address}
              </Text>
            </Group>
          </Stack>

          <Tooltip label="View Details">
            <ActionIcon
              component={Link}
              href={`/gyms/${gym.id}`}
              variant="light"
              color="forest"
              size="lg"
            >
              <IconEdit size="1rem" />
            </ActionIcon>
          </Tooltip>
        </Group>

        {/* Contact Info */}
        {(gym.email || gym.phone) && (
          <Group gap="lg">
            {gym.email && (
              <Group gap="xs">
                <IconMail size="0.9rem" color="var(--mantine-color-gray-5)" />
                <Text size="xs" c="gray.6">{gym.email}</Text>
              </Group>
            )}
            {gym.phone && (
              <Group gap="xs">
                <IconPhone size="0.9rem" color="var(--mantine-color-gray-5)" />
                <Text size="xs" c="gray.6">{gym.phone}</Text>
              </Group>
            )}
          </Group>
        )}

        {/* Owner Info */}
        <Group justify="space-between" align="center">
          <Stack gap={4}>
            <Text size="xs" c="gray.5" fw={500}>Owner</Text>
            {gym.owner ? (
              <Group gap="xs">
                <Badge color="forest" variant="light" size="sm">
                  {gym.owner.name}
                </Badge>
                <Text size="xs" c="gray.6">{gym.owner.email}</Text>
              </Group>
            ) : (
              <Badge color="gray" variant="light" size="sm">
                No owner assigned
              </Badge>
            )}
          </Stack>
        </Group>

        {/* Stats */}
        <Group justify="space-between">
          <Group gap="lg">
            <Stack gap={2} align="center">
              <Text size="xl" fw={700} c="forest.6">
                {gym.locationCount}
              </Text>
              <Text size="xs" c="gray.6" ta="center">
                Locations
              </Text>
            </Stack>
            
            <Stack gap={2} align="center">
              <Text size="xl" fw={700} c="forest.6">
                {gym.memberCount}
              </Text>
              <Text size="xs" c="gray.6" ta="center">
                Members
              </Text>
            </Stack>
          </Group>

          <Stack gap={2} align="flex-end">
            <Text size="xs" c="gray.5">Created</Text>
            <Text size="xs" c="gray.6" fw={500}>
              {createdDate}
            </Text>
          </Stack>
        </Group>
      </Stack>
    </Card>
  );
}