"use client";

import {
  Card,
  Stack,
  Text,
  Group,
  ActionIcon,
  Badge,
  List
} from '@mantine/core';
import { IconEdit, IconTrash, IconTags, IconTemplate } from '@tabler/icons-react';
import { ActivityGroup, ActivityTemplate } from '@/types/admin';

interface ActivityGroupCardProps {
  group: ActivityGroup;
  templates: ActivityTemplate[];
  onEdit: (group: ActivityGroup) => void;
  onDelete: (group: ActivityGroup) => void;
}

export function ActivityGroupCard({ group, templates, onEdit, onDelete }: ActivityGroupCardProps) {
  // Filter templates that belong to this group
  const groupTemplates = templates.filter(template => template.activityGroupId === group.id);

  return (
    <Card shadow="sm" padding="lg" radius="md" withBorder>
      <Stack gap="md">
        <Group gap="xs" align="center">
          <IconTags size="1.2rem" color="var(--mantine-color-forest-6)" />
          <Text fw={600} size="md" c="gray.8" style={{ flex: 1 }}>
            {group.name}
          </Text>
        </Group>

        {/* Templates List */}
        {groupTemplates.length > 0 ? (
          <Stack gap="xs">
            <Group gap="xs">
              <IconTemplate size="0.9rem" color="var(--mantine-color-gray-6)" />
              <Text size="sm" fw={500} c="gray.7">
                Templates ({groupTemplates.length})
              </Text>
            </Group>
            <List size="sm" spacing="xs" withPadding>
              {groupTemplates.map(template => (
                <List.Item key={template.id}>
                  <Text size="sm" c="gray.6">
                    {template.name}
                  </Text>
                </List.Item>
              ))}
            </List>
          </Stack>
        ) : (
          <Group gap="xs">
            <IconTemplate size="0.9rem" color="var(--mantine-color-gray-4)" />
            <Text size="sm" c="gray.5" fs="italic">
              No templates assigned
            </Text>
          </Group>
        )}

        <Group justify="flex-end" align="center" pt="xs">
          <Group gap="xs">
            <ActionIcon
              variant="light"
              color="gray"
              size="sm"
              onClick={() => onEdit(group)}
            >
              <IconEdit size="0.8rem" />
            </ActionIcon>
            <ActionIcon
              variant="light"
              color="red"
              size="sm"
              onClick={() => onDelete(group)}
            >
              <IconTrash size="0.8rem" />
            </ActionIcon>
          </Group>
        </Group>
      </Stack>
    </Card>
  );
}