'use client';

import { useState } from 'react';
import { Text, Card, Stack, Group, Button, NumberInput, Select, ActionIcon, Alert } from '@mantine/core';
import { IconPlus, IconTrash, IconTarget } from '@tabler/icons-react';
import { useActivityGroups } from '@/lib/api/hooks';
import type { GroupPercentage, ActivityGroup } from '@ironlogic/shared';
import { nanoid } from 'nanoid';

interface GroupPercentageEditorProps {
  groupPercentages: GroupPercentage[];
  onChange: (groupPercentages: GroupPercentage[]) => void;
  scope: 'block' | 'week';
}

export function GroupPercentageEditor({ groupPercentages, onChange, scope }: GroupPercentageEditorProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const { data: activityGroups = [], isLoading } = useActivityGroups();

  // Ensure we have a proper array
  const groups: ActivityGroup[] = Array.isArray(activityGroups) ? activityGroups : [];

  const addTarget = (groupId: string, percentage: number) => {
    const group = groups.find(g => g.id === groupId);
    const newTarget: GroupPercentage = {
      id: nanoid(),
      groupId,
      groupName: group?.name,
      percentage,
    };

    onChange([...groupPercentages, newTarget]);
    setShowAddForm(false);
  };

  const updateTarget = (targetId: string, updates: Partial<GroupPercentage>) => {
    const updatedTargets = groupPercentages.map(target =>
      target.id === targetId ? { ...target, ...updates } : target
    );
    onChange(updatedTargets);
  };

  const removeTarget = (targetId: string) => {
    const updatedTargets = groupPercentages.filter(target => target.id !== targetId);
    onChange(updatedTargets);
  };

  const totalPercentage = groupPercentages.reduce((sum, target) => sum + target.percentage, 0);
  const isOverAllocated = totalPercentage > 100;

  // Get available groups (not already targeted)
  const availableGroups = groups.filter(group => 
    !groupPercentages.some(target => target.groupId === group.id)
  );

  return (
    <Stack gap="md">
      {/* Current Targets */}
      {groupPercentages.length > 0 && (
        <Stack gap="sm">
          {groupPercentages.map((target) => (
            <Card key={target.id} padding="sm" withBorder>
              <Group justify="space-between">
                <div style={{ flex: 1 }}>
                  <Text size="sm" fw={500}>
                    {target.groupName || `Group ${target.groupId.slice(-8)}`}
                  </Text>
                  <NumberInput
                    size="xs"
                    value={target.percentage}
                    onChange={(value) => updateTarget(target.id, { percentage: Number(value) || 0 })}
                    min={0}
                    max={100}
                    suffix="%"
                    style={{ width: '80px', marginTop: '4px' }}
                  />
                </div>
                <ActionIcon
                  variant="subtle"
                  color="red"
                  size="sm"
                  onClick={() => removeTarget(target.id)}
                >
                  <IconTrash size={14} />
                </ActionIcon>
              </Group>
            </Card>
          ))}
          
          {/* Total percentage indicator */}
          <Card 
            padding="sm" 
            withBorder 
            style={{ 
              backgroundColor: isOverAllocated 
                ? 'var(--mantine-color-red-0)' 
                : totalPercentage === 100 
                  ? 'var(--mantine-color-green-0)'
                  : 'var(--mantine-color-yellow-0)'
            }}
          >
            <Group justify="space-between">
              <Text size="sm" fw={500}>
                Total Allocated
              </Text>
              <Text 
                size="sm" 
                fw={700}
                c={isOverAllocated ? 'red' : totalPercentage === 100 ? 'green' : 'orange'}
              >
                {totalPercentage.toFixed(1)}%
              </Text>
            </Group>
            {isOverAllocated && (
              <Text size="xs" c="red" mt="xs">
                Total exceeds 100% - adjust targets
              </Text>
            )}
          </Card>
        </Stack>
      )}

      {/* Add New Target */}
      {availableGroups.length > 0 && (
        <>
          {!showAddForm ? (
            <Button
              variant="light"
              size="sm"
              leftSection={<IconPlus size={14} />}
              onClick={() => setShowAddForm(true)}
              fullWidth
            >
              Add {scope} volume target
            </Button>
          ) : (
            <AddTargetForm
              availableGroups={availableGroups}
              onAdd={addTarget}
              onCancel={() => setShowAddForm(false)}
              remainingPercentage={Math.max(0, 100 - totalPercentage)}
            />
          )}
        </>
      )}

      {/* No targets state */}
      {groupPercentages.length === 0 && availableGroups.length === 0 && (
        <Card padding="md" withBorder style={{ backgroundColor: 'var(--mantine-color-gray-0)' }}>
          <div style={{ textAlign: 'center' }}>
            <IconTarget size={24} color="var(--mantine-color-gray-4)" />
            <Text c="dimmed" size="sm" mt="xs">
              {isLoading ? 'Loading activity groups...' : 'No activity groups available'}
            </Text>
            {!isLoading && (
              <Text size="xs" c="dimmed" mt="xs">
                Create activity groups first to set volume targets
              </Text>
            )}
          </div>
        </Card>
      )}

      {/* Help text */}
      {availableGroups.length > 0 && (
        <Alert variant="light" color="blue">
          <Text size="xs">
            Set percentage targets for how much rep volume each activity group should contribute to this {scope}.
            For example, 30% means 30% of all reps should come from that group's activities.
          </Text>
        </Alert>
      )}
    </Stack>
  );
}

interface AddTargetFormProps {
  availableGroups: ActivityGroup[];
  onAdd: (groupId: string, percentage: number) => void;
  onCancel: () => void;
  remainingPercentage: number;
}

function AddTargetForm({ availableGroups, onAdd, onCancel, remainingPercentage }: AddTargetFormProps) {
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');
  const [percentage, setPercentage] = useState(remainingPercentage);

  const handleAdd = () => {
    if (selectedGroupId && percentage > 0) {
      onAdd(selectedGroupId, percentage);
    }
  };

  const groupOptions = availableGroups.map(group => ({
    value: group.id,
    label: group.name,
  }));

  return (
    <Card padding="sm" withBorder>
      <Stack gap="sm">
        <Select
          placeholder="Select activity group"
          data={groupOptions}
          value={selectedGroupId}
          onChange={(value) => setSelectedGroupId(value || '')}
          size="sm"
        />
        <NumberInput
          placeholder="Target percentage"
          value={percentage}
          onChange={(value) => setPercentage(Number(value) || 0)}
          min={0}
          max={100}
          suffix="%"
          size="sm"
        />
        <Group justify="flex-end" gap="xs">
          <Button variant="subtle" size="xs" onClick={onCancel}>
            Cancel
          </Button>
          <Button 
            size="xs" 
            onClick={handleAdd}
            disabled={!selectedGroupId || percentage <= 0}
          >
            Add Target
          </Button>
        </Group>
      </Stack>
    </Card>
  );
}