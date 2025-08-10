"use client";

import { useState } from 'react';
import { 
  Title, 
  Text, 
  Stack, 
  LoadingOverlay, 
  Alert, 
  Button,
  Group,
  Grid,
  Tabs,
  TextInput
} from "@mantine/core";
import { 
  IconActivity, 
  IconAlertCircle, 
  IconPlus,
  IconSearch,
  IconTemplate,
  IconTags
} from "@tabler/icons-react";
import { useDisclosure } from '@mantine/hooks';
import { useDebouncedValue } from '@mantine/hooks';
import { useAuth } from '@/contexts/AuthContext';
import { getUserRole } from '@/lib/user-utils';
import { useActivityGroups, useActivityTemplates } from '@/lib/api/hooks';
import { ActivityGroup, ActivityTemplate } from '@/types/admin';
import { ActivityGroupCard } from '@/components/activity/ActivityGroupCard';
import { ActivityTemplateCard } from '@/components/activity/ActivityTemplateCard';
import { CreateActivityGroupModal } from '@/components/activity/CreateActivityGroupModal';
import { EditActivityGroupModal } from '@/components/activity/EditActivityGroupModal';
import { DeleteActivityGroupModal } from '@/components/activity/DeleteActivityGroupModal';
import { CreateActivityTemplateModal } from '@/components/activity/CreateActivityTemplateModal';
import { EditActivityTemplateModal } from '@/components/activity/EditActivityTemplateModal';
import { DeleteActivityTemplateModal } from '@/components/activity/DeleteActivityTemplateModal';

export default function ActivitiesPage() {
  const { user } = useAuth();
  const userRole = getUserRole(user);
  
  const [activeTab, setActiveTab] = useState<string>('groups');
  const [groupSearchQuery, setGroupSearchQuery] = useState('');
  const [templateSearchQuery, setTemplateSearchQuery] = useState('');
  const [debouncedGroupSearch] = useDebouncedValue(groupSearchQuery, 300);
  const [debouncedTemplateSearch] = useDebouncedValue(templateSearchQuery, 300);
  
  // Selected items for modals
  const [selectedGroup, setSelectedGroup] = useState<ActivityGroup | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<ActivityTemplate | null>(null);
  const [groupToDelete, setGroupToDelete] = useState<ActivityGroup | null>(null);
  const [templateToDelete, setTemplateToDelete] = useState<ActivityTemplate | null>(null);
  
  // Modal states
  const [createGroupOpened, { open: openCreateGroup, close: closeCreateGroup }] = useDisclosure(false);
  const [editGroupOpened, { open: openEditGroup, close: closeEditGroup }] = useDisclosure(false);
  const [deleteGroupOpened, { open: openDeleteGroup, close: closeDeleteGroup }] = useDisclosure(false);
  const [createTemplateOpened, { open: openCreateTemplate, close: closeCreateTemplate }] = useDisclosure(false);
  const [editTemplateOpened, { open: openEditTemplate, close: closeEditTemplate }] = useDisclosure(false);
  const [deleteTemplateOpened, { open: openDeleteTemplate, close: closeDeleteTemplate }] = useDisclosure(false);

  const { data: groupsData, isLoading: groupsLoading, error: groupsError } = useActivityGroups();
  const { data: templatesData, isLoading: templatesLoading, error: templatesError } = useActivityTemplates();

  // Filter data based on search
  const filteredGroups = Array.isArray(groupsData) 
    ? groupsData.filter((group: any) => 
        group.name.toLowerCase().includes(debouncedGroupSearch.toLowerCase())
      )
    : [];

  const filteredTemplates = Array.isArray(templatesData)
    ? templatesData.filter((template: any) =>
        template.name.toLowerCase().includes(debouncedTemplateSearch.toLowerCase())
      )
    : [];

  // No longer need to calculate counts since we're passing templates directly

  // Modal handlers
  const handleCreateGroup = () => openCreateGroup();
  const handleEditGroup = (group: ActivityGroup) => {
    setSelectedGroup(group);
    openEditGroup();
  };
  const handleDeleteGroup = (group: ActivityGroup) => {
    setGroupToDelete(group);
    openDeleteGroup();
  };

  const handleCreateTemplate = () => openCreateTemplate();
  const handleEditTemplate = (template: ActivityTemplate) => {
    setSelectedTemplate(template);
    openEditTemplate();
  };
  const handleDeleteTemplate = (template: ActivityTemplate) => {
    setTemplateToDelete(template);
    openDeleteTemplate();
  };

  // Check permissions
  const canManageActivities = userRole === 'gymowner' || userRole === 'admin' || userRole === 'trainer';
  
  if (!canManageActivities) {
    return (
      <Stack gap="xl">
        <Stack gap="xs">
          <Title order={1} size="h2" c="gray.8">
            Activities
          </Title>
          <Text size="sm" c="gray.6">
            Manage activity groups and templates
          </Text>
        </Stack>

        <Alert 
          icon={<IconAlertCircle size="1rem" />} 
          title="Access Denied" 
          color="red"
          variant="light"
        >
          You don't have permission to manage activities. Contact your gym owner.
        </Alert>
      </Stack>
    );
  }

  return (
    <Stack gap="xl">
      <Stack gap="xs">
        <Group justify="space-between" align="flex-start">
          <Stack gap="xs">
            <Title order={1} size="h2" c="gray.8">
              Activities
            </Title>
            <Text size="sm" c="gray.6">
              Manage activity groups and templates
            </Text>
          </Stack>
        </Group>
      </Stack>

      <Tabs value={activeTab} onChange={(value) => setActiveTab(value || 'groups')}>
        <Tabs.List>
          <Tabs.Tab 
            value="groups" 
            leftSection={<IconTags size="1rem" />}
          >
            Activity Groups
          </Tabs.Tab>
          <Tabs.Tab 
            value="templates" 
            leftSection={<IconTemplate size="1rem" />}
          >
            Activity Templates
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="groups">
          <Stack gap="lg" mt="md">
            <Group justify="space-between">
              <TextInput
                placeholder="Search activity groups..."
                leftSection={<IconSearch size="1rem" />}
                value={groupSearchQuery}
                onChange={(e) => setGroupSearchQuery(e.target.value)}
                style={{ flex: 1, maxWidth: 400 }}
              />
              
              <Button
                leftSection={<IconPlus size="1rem" />}
                onClick={handleCreateGroup}
                variant="filled"
                color="forest"
              >
                Add Group
              </Button>
            </Group>

            {groupsLoading && <LoadingOverlay visible />}
            
            {groupsError && (
              <Alert 
                icon={<IconAlertCircle size="1rem" />} 
                title="Error Loading Groups" 
                color="red"
                variant="light"
              >
                {groupsError instanceof Error ? groupsError.message : 'Failed to load activity groups'}
              </Alert>
            )}

            {filteredGroups.length === 0 && !groupsLoading && !groupsError && (
              <Alert 
                icon={<IconTags size="1rem" />} 
                title="No Activity Groups" 
                color="blue"
                variant="light"
              >
                {debouncedGroupSearch ? 'No groups match your search.' : 'No activity groups have been created yet.'}
                {!debouncedGroupSearch && (
                  <Button 
                    size="xs" 
                    variant="light" 
                    color="blue" 
                    mt="sm"
                    leftSection={<IconPlus size="0.8rem" />}
                    onClick={handleCreateGroup}
                  >
                    Create Your First Group
                  </Button>
                )}
              </Alert>
            )}

            {filteredGroups.length > 0 && (
              <Grid>
                {filteredGroups.map((group: any) => (
                  <Grid.Col key={group.id} span={{ base: 12, md: 6, lg: 4 }}>
                    <ActivityGroupCard
                      group={group}
                      templates={Array.isArray(templatesData) ? templatesData : []}
                      onEdit={handleEditGroup}
                      onDelete={handleDeleteGroup}
                    />
                  </Grid.Col>
                ))}
              </Grid>
            )}
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="templates">
          <Stack gap="lg" mt="md">
            <Group justify="space-between">
              <TextInput
                placeholder="Search activity templates..."
                leftSection={<IconSearch size="1rem" />}
                value={templateSearchQuery}
                onChange={(e) => setTemplateSearchQuery(e.target.value)}
                style={{ flex: 1, maxWidth: 400 }}
              />
              
              <Button
                leftSection={<IconPlus size="1rem" />}
                onClick={handleCreateTemplate}
                variant="filled"
                color="forest"
                disabled={filteredGroups.length === 0}
              >
                Add Template
              </Button>
            </Group>

            {templatesLoading && <LoadingOverlay visible />}
            
            {templatesError && (
              <Alert 
                icon={<IconAlertCircle size="1rem" />} 
                title="Error Loading Templates" 
                color="red"
                variant="light"
              >
                {templatesError instanceof Error ? templatesError.message : 'Failed to load activity templates'}
              </Alert>
            )}

            {filteredGroups.length === 0 && !groupsLoading && (
              <Alert 
                icon={<IconTags size="1rem" />} 
                title="No Activity Groups" 
                color="yellow"
                variant="light"
              >
                You need to create activity groups before you can create templates.
                <Button 
                  size="xs" 
                  variant="light" 
                  color="blue" 
                  mt="sm"
                  leftSection={<IconPlus size="0.8rem" />}
                  onClick={() => setActiveTab('groups')}
                >
                  Go to Activity Groups
                </Button>
              </Alert>
            )}

            {filteredTemplates.length === 0 && !templatesLoading && !templatesError && filteredGroups.length > 0 && (
              <Alert 
                icon={<IconTemplate size="1rem" />} 
                title="No Activity Templates" 
                color="blue"
                variant="light"
              >
                {debouncedTemplateSearch ? 'No templates match your search.' : 'No activity templates have been created yet.'}
                {!debouncedTemplateSearch && (
                  <Button 
                    size="xs" 
                    variant="light" 
                    color="blue" 
                    mt="sm"
                    leftSection={<IconPlus size="0.8rem" />}
                    onClick={handleCreateTemplate}
                  >
                    Create Your First Template
                  </Button>
                )}
              </Alert>
            )}

            {filteredTemplates.length > 0 && (
              <Grid>
                {filteredTemplates.map((template: any) => (
                  <Grid.Col key={template.id} span={{ base: 12, md: 6, lg: 4 }}>
                    <ActivityTemplateCard
                      template={template}
                      groups={filteredGroups}
                      onEdit={handleEditTemplate}
                      onDelete={handleDeleteTemplate}
                    />
                  </Grid.Col>
                ))}
              </Grid>
            )}
          </Stack>
        </Tabs.Panel>
      </Tabs>

      {/* Modals */}
      <CreateActivityGroupModal
        opened={createGroupOpened}
        onClose={closeCreateGroup}
      />

      <EditActivityGroupModal
        opened={editGroupOpened}
        onClose={closeEditGroup}
        group={selectedGroup}
      />

      <DeleteActivityGroupModal
        opened={deleteGroupOpened}
        onClose={closeDeleteGroup}
        group={groupToDelete}
        templates={Array.isArray(templatesData) ? templatesData : []}
      />

      <CreateActivityTemplateModal
        opened={createTemplateOpened}
        onClose={closeCreateTemplate}
        groups={filteredGroups}
      />

      <EditActivityTemplateModal
        opened={editTemplateOpened}
        onClose={closeEditTemplate}
        template={selectedTemplate}
        groups={filteredGroups}
      />

      <DeleteActivityTemplateModal
        opened={deleteTemplateOpened}
        onClose={closeDeleteTemplate}
        template={templateToDelete}
      />
    </Stack>
  );
}