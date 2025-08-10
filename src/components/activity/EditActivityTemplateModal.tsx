"use client";

import { useState, useEffect } from 'react';
import {
  Modal,
  Stack,
  TextInput,
  Textarea,
  Select,
  Button,
  Group,
  Text,
  Alert,
  LoadingOverlay
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { IconTemplate, IconAlertCircle, IconTags } from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import { useUpdateActivityTemplate } from '@/lib/api/hooks';
import { ActivityTemplate, ActivityGroup } from '@/types/admin';
import { useQueryClient } from '@tanstack/react-query';

interface EditActivityTemplateModalProps {
  opened: boolean;
  onClose: () => void;
  template: ActivityTemplate | null;
  groups: ActivityGroup[];
}

interface EditTemplateFormData {
  name: string;
  description: string;
  activityGroupId: string;
}

export function EditActivityTemplateModal({ opened, onClose, template, groups }: EditActivityTemplateModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const updateTemplateMutation = useUpdateActivityTemplate(template?.id || '');

  const form = useForm<EditTemplateFormData>({
    initialValues: {
      name: '',
      description: '',
      activityGroupId: ''
    },
    validate: {
      name: (value) => {
        if (!value?.trim()) return 'Template name is required';
        if (value.length > 200) return 'Template name must be 200 characters or less';
        return null;
      },
      activityGroupId: (value) => {
        if (!value) return 'Activity group is required';
        return null;
      },
      description: (value) => {
        if (value && value.length > 1000) return 'Description must be 1000 characters or less';
        return null;
      }
    }
  });

  // Update form when template changes
  useEffect(() => {
    if (template && opened) {
      form.setValues({
        name: template.name || '',
        description: template.description || '',
        activityGroupId: template.activityGroupId || ''
      });
    }
  }, [template, opened]);

  // Convert groups to select options
  const groupOptions = groups.map(group => ({
    value: group.id,
    label: group.name
  }));

  const handleSubmit = async (values: EditTemplateFormData) => {
    if (!template) return;

    try {
      setLoading(true);
      setError(null);
      
      const templateData = {
        name: values.name.trim(),
        description: values.description.trim() || undefined,
        activityGroupId: values.activityGroupId
      };

      await updateTemplateMutation.mutateAsync(templateData);
      
      // Manually invalidate to ensure UI updates
      await queryClient.invalidateQueries({ queryKey: ["activity-templates"] });
      await queryClient.invalidateQueries({ queryKey: ["activity-groups"] });
      
      notifications.show({
        title: 'Success',
        message: `Activity template "${templateData.name}" has been updated successfully`,
        color: 'green'
      });
      
      onClose();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update activity template';
      setError(errorMessage);
      notifications.show({
        title: 'Error',
        message: errorMessage,
        color: 'red'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    form.reset();
    setError(null);
    onClose();
  };

  if (!template) return null;

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title={
        <Group gap="xs">
          <IconTemplate size="1.2rem" color="var(--mantine-color-forest-6)" />
          <Text fw={600} size="lg">
            Edit Activity Template
          </Text>
        </Group>
      }
      size="md"
      centered
    >
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="md">
          {error && (
            <Alert
              icon={<IconAlertCircle size="1rem" />}
              title="Error"
              color="red"
              variant="light"
            >
              {error}
            </Alert>
          )}

          <TextInput
            label="Template Name"
            placeholder="Enter activity template name"
            leftSection={<IconTemplate size="1rem" />}
            required
            {...form.getInputProps('name')}
          />

          <Textarea
            label="Description"
            placeholder="Enter template description (optional)"
            rows={3}
            {...form.getInputProps('description')}
          />

          <Select
            label="Activity Group"
            placeholder="Select an activity group"
            leftSection={<IconTags size="1rem" />}
            required
            data={groupOptions}
            searchable
            {...form.getInputProps('activityGroupId')}
          />

          <Group justify="flex-end" mt="md">
            <Button
              variant="light"
              color="gray"
              onClick={handleClose}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="filled"
              color="forest"
              loading={loading}
            >
              Update Template
            </Button>
          </Group>
        </Stack>
      </form>
      
      <LoadingOverlay visible={loading} />
    </Modal>
  );
}