"use client";

import {
  Card,
  Stack,
  Text,
  Group,
  ActionIcon,
  Badge
} from '@mantine/core';
import { IconEdit, IconTrash, IconTemplate, IconTags } from '@tabler/icons-react';
import { ActivityTemplate, ActivityGroup } from '@/types/admin';

interface ActivityTemplateCardProps {
  template: ActivityTemplate;
  groups: ActivityGroup[];
  onEdit: (template: ActivityTemplate) => void;
  onDelete: (template: ActivityTemplate) => void;
}

export function ActivityTemplateCard({ template, groups, onEdit, onDelete }: ActivityTemplateCardProps) {
  // Find the group for this template
  const group = groups.find(g => g.id === template.activityGroupId);

  return (
    <Card shadow="sm" padding="lg" radius="md" withBorder>
      <Stack gap="md">
        <Group gap="xs" align="center">
          <IconTemplate size="1.2rem" color="var(--mantine-color-forest-6)" />
          <Text fw={600} size="md" c="gray.8" style={{ flex: 1 }}>
            {template.name}
          </Text>
        </Group>

        {template.description && (
          <Text size="sm" c="gray.6" lineClamp={2}>
            {template.description}
          </Text>
        )}

        <Group justify="space-between" align="center" pt="xs">
          <Group gap="xs">
            <IconTags size="0.8rem" color="var(--mantine-color-gray-6)" />
            <Badge variant="light" color="gray" size="sm">
              {group?.name || 'Unknown Group'}
            </Badge>
          </Group>
          
          <Group gap="xs">
            <ActionIcon
              variant="light"
              color="gray"
              size="sm"
              onClick={() => onEdit(template)}
            >
              <IconEdit size="0.8rem" />
            </ActionIcon>
            <ActionIcon
              variant="light"
              color="red"
              size="sm"
              onClick={() => onDelete(template)}
            >
              <IconTrash size="0.8rem" />
            </ActionIcon>
          </Group>
        </Group>
      </Stack>
    </Card>
  );
}