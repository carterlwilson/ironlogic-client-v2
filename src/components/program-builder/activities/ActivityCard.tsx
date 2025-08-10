'use client';

import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card, Group, Text, Badge, ActionIcon, Collapse, Stack, NumberInput, Select, Textarea } from '@mantine/core';
import { IconGripVertical, IconEdit, IconTrash, IconWeight, IconTarget, IconActivity } from '@tabler/icons-react';
import { useBenchmarkTemplatesByType } from '@/lib/hooks/useBenchmarkTemplates';
import type { Activity } from '@ironlogic/shared';

interface ActivityCardProps {
  activity: Activity;
  onUpdate: (updates: Partial<Activity>) => void;
  onDelete: () => void;
  isNewlyAdded?: boolean;
}

export function ActivityCard({ activity, onUpdate, onDelete, isNewlyAdded = false }: ActivityCardProps) {
  const [isEditing, setIsEditing] = useState(isNewlyAdded);
  const [isExpanded, setIsExpanded] = useState(isNewlyAdded);

  // Fetch benchmark templates for lift activities
  const { data: benchmarkTemplates = [] } = useBenchmarkTemplatesByType('Lift');

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: activity.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'PrimaryLift':
        return <IconWeight size={16} color="var(--mantine-color-blue-6)" />;
      case 'AccessoryLift':
        return <IconWeight size={16} color="var(--mantine-color-green-6)" />;
      case 'Other':
        return <IconTarget size={16} color="var(--mantine-color-orange-6)" />;
      default:
        return <IconActivity size={16} />;
    }
  };

  const getActivityTypeColor = (type: string) => {
    switch (type) {
      case 'PrimaryLift':
        return 'blue';
      case 'AccessoryLift':
        return 'green';
      case 'Other':
        return 'orange';
      default:
        return 'gray';
    }
  };

  const isLiftActivity = activity.type === 'PrimaryLift' || activity.type === 'AccessoryLift';

  const handleFieldUpdate = (field: keyof Activity, value: any) => {
    onUpdate({ [field]: value });
  };

  return (
    <Card
      ref={setNodeRef}
      style={style}
      withBorder
      padding="md"
      shadow={isDragging ? "lg" : "sm"}
    >
      <Group justify="space-between" mb="xs">
        <Group>
          <ActionIcon
            variant="subtle"
            color="gray"
            size="sm"
            style={{ cursor: 'grab' }}
            {...attributes}
            {...listeners}
          >
            <IconGripVertical size={14} />
          </ActionIcon>
          
          {getActivityIcon(activity.type)}
          
          <div>
            <Text fw={500} size="sm">
              {activity.name}
            </Text>
            <Group gap="xs">
              <Badge size="xs" color={getActivityTypeColor(activity.type)}>
                {activity.type}
              </Badge>
              {isLiftActivity && activity.sets && activity.repetitions && (
                <Badge size="xs" variant="light">
                  {activity.sets} × {activity.repetitions}
                </Badge>
              )}
              {isLiftActivity && activity.percentOfMax && (
                <Badge size="xs" variant="light" color="yellow">
                  {activity.percentOfMax}% 1RM
                </Badge>
              )}
              {isLiftActivity && (!activity.sets || !activity.repetitions || !activity.percentOfMax) && (
                <Badge size="xs" variant="light" color="orange">
                  Need Config
                </Badge>
              )}
            </Group>
          </div>
        </Group>

        <Group gap="xs">
          <ActionIcon
            variant="subtle"
            color="blue"
            size="sm"
            onClick={() => {
              setIsExpanded(!isExpanded);
              setIsEditing(!isEditing);
            }}
          >
            <IconEdit size={14} />
          </ActionIcon>
          <ActionIcon
            variant="subtle"
            color="red"
            size="sm"
            onClick={onDelete}
          >
            <IconTrash size={14} />
          </ActionIcon>
        </Group>
      </Group>

      <Collapse in={isExpanded}>
        <Stack gap="md" mt="md" pt="md" style={{ borderTop: '1px solid var(--mantine-color-gray-3)' }}>
          {/* Activity Type Selector */}
          <Select
            label="Activity Type"
            value={activity.type}
            onChange={(value) => handleFieldUpdate('type', value as 'PrimaryLift' | 'AccessoryLift' | 'Other')}
            data={[
              { value: 'PrimaryLift', label: 'Primary Lift' },
              { value: 'AccessoryLift', label: 'Accessory Lift' },
              { value: 'Other', label: 'Other' },
            ]}
            size="sm"
          />
          
          {isLiftActivity ? (
            <>
              <Group grow>
                <NumberInput
                  label="Sets"
                  value={activity.sets || 0}
                  onChange={(value) => handleFieldUpdate('sets', Number(value) || 0)}
                  min={0}
                  size="sm"
                />
                <NumberInput
                  label="Reps"
                  value={activity.repetitions || 0}
                  onChange={(value) => handleFieldUpdate('repetitions', Number(value) || 0)}
                  min={0}
                  size="sm"
                />
                <NumberInput
                  label="% of 1RM"
                  value={activity.percentOfMax || 0}
                  onChange={(value) => handleFieldUpdate('percentOfMax', Number(value) || 0)}
                  min={0}
                  max={200}
                  size="sm"
                />
              </Group>
              
              <Select
                label="Benchmark Template"
                placeholder="Select benchmark for % calculation"
                value={activity.benchmarkTemplateId || ''}
                onChange={(value) => handleFieldUpdate('benchmarkTemplateId', value)}
                data={[
                  { value: '', label: 'No benchmark selected' },
                  ...benchmarkTemplates.map(template => ({
                    value: template.id,
                    label: template.name,
                  })),
                ]}
                size="sm"
              />
            </>
          ) : (
            <Textarea
              label="Measurement Notes"
              placeholder="Notes about this activity (duration, distance, etc.)"
              value={activity.measurementNotes || ''}
              onChange={(event) => handleFieldUpdate('measurementNotes', event.currentTarget.value)}
              size="sm"
              rows={3}
            />
          )}

          <Textarea
            label="Notes"
            placeholder="Additional notes about this activity"
            value={activity.notes || ''}
            onChange={(event) => handleFieldUpdate('notes', event.currentTarget.value)}
            size="sm"
            rows={2}
          />
        </Stack>
      </Collapse>
    </Card>
  );
}