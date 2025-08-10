'use client';

import { useState } from 'react';
import { Modal, Stack, Button, Group, Text, Card, Grid, Badge, TextInput, Loader, Alert } from '@mantine/core';
import { IconWeight, IconTarget, IconActivity, IconSearch } from '@tabler/icons-react';
import { useActivityTemplates } from '@/lib/api/hooks';
import type { Activity, ActivityTemplate } from '@ironlogic/shared';

interface AddActivityModalProps {
  opened: boolean;
  onClose: () => void;
  onAdd: (activity: Omit<Activity, 'id' | 'order'>) => void;
}

export function AddActivityModal({ opened, onClose, onAdd }: AddActivityModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<ActivityTemplate | null>(null);

  const { data: rawTemplates = [], isLoading, error } = useActivityTemplates();
  
  // Ensure we have a proper array of ActivityTemplate objects
  const templates: ActivityTemplate[] = Array.isArray(rawTemplates) ? rawTemplates : [];

  const filteredTemplates = templates.filter((template: ActivityTemplate) =>
    template.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getActivityType = (template: ActivityTemplate): 'PrimaryLift' | 'AccessoryLift' | 'Other' => {
    // Auto-detect based on common activity names, defaulting to AccessoryLift for lifts
    const name = template.name.toLowerCase();
    
    // Primary lifts (main compound movements)
    if (name.includes('squat') || name.includes('deadlift') || 
        name.includes('bench press') || name.includes('overhead press') ||
        name.includes('press') && (name.includes('military') || name.includes('shoulder'))) {
      return 'PrimaryLift';
    }
    
    // Check if it's likely a lifting movement (has common lifting terms)
    if (name.includes('curl') || name.includes('extension') || name.includes('raise') ||
        name.includes('row') || name.includes('pull') || name.includes('push') ||
        name.includes('fly') || name.includes('press') || name.includes('lift') ||
        name.includes('dip') || name.includes('chin') || name.includes('pullup')) {
      return 'AccessoryLift';
    }
    
    // Everything else (cardio, stretching, etc.)
    return 'Other';
  };

  const getTypeIcon = (type: string) => {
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

  const getTypeColor = (type: string) => {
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

  const handleSelectTemplate = (template: ActivityTemplate) => {
    const activityType = getActivityType(template);
    
    const newActivity: Omit<Activity, 'id' | 'order'> = {
      type: activityType,
      name: template.name,
      activityGroupId: template.activityGroupId,
      activityGroup: template.activityGroup,
      // Initialize with default values for lift activities
      sets: activityType !== 'Other' ? (activityType === 'PrimaryLift' ? 5 : 3) : undefined,
      repetitions: activityType !== 'Other' ? (activityType === 'PrimaryLift' ? 5 : 10) : undefined,
      percentOfMax: activityType !== 'Other' ? (activityType === 'PrimaryLift' ? 85 : 70) : undefined,
    };

    onAdd(newActivity);
    setSelectedTemplate(null);
    setSearchQuery('');
    onClose();
  };

  const handleClose = () => {
    setSelectedTemplate(null);
    setSearchQuery('');
    onClose();
  };

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title="Add Activity"
      size="lg"
    >
      <Stack gap="md">
        <Text size="sm" c="dimmed">
          Select an activity template to add to this day. You can configure the sets, reps, and other details after adding.
        </Text>

        <TextInput
          placeholder="Search activity templates..."
          leftSection={<IconSearch size={16} />}
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.currentTarget.value)}
        />

        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
            <Loader size="md" />
          </div>
        ) : error ? (
          <Alert color="red">
            Error loading activity templates. Please try again.
          </Alert>
        ) : filteredTemplates.length === 0 ? (
          <Card padding="xl" withBorder style={{ backgroundColor: 'var(--mantine-color-gray-0)' }}>
            <div style={{ textAlign: 'center' }}>
              <Text c="dimmed" mb="md">
                {searchQuery ? 'No activity templates match your search' : 'No activity templates available'}
              </Text>
              <Text size="sm" c="dimmed">
                Create activity templates in the Activities section first
              </Text>
            </div>
          </Card>
        ) : (
          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            <Grid>
              {filteredTemplates.map((template: ActivityTemplate) => {
                const activityType = getActivityType(template);
                return (
                  <Grid.Col key={template.id} span={12}>
                    <Card
                      withBorder
                      padding="md"
                      style={{ cursor: 'pointer' }}
                      onClick={() => handleSelectTemplate(template)}
                    >
                      <Group justify="space-between">
                        <Group>
                          {getTypeIcon(activityType)}
                          <div>
                            <Text fw={500}>{template.name}</Text>
                            {template.activityGroup && (
                              <Text size="sm" c="dimmed">
                                {template.activityGroup.name}
                              </Text>
                            )}
                          </div>
                        </Group>
                        <Badge color={getTypeColor(activityType)} variant="light">
                          {activityType}
                        </Badge>
                      </Group>
                    </Card>
                  </Grid.Col>
                );
              })}
            </Grid>
          </div>
        )}

        <Group justify="flex-end" mt="md">
          <Button variant="subtle" onClick={handleClose}>
            Cancel
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}