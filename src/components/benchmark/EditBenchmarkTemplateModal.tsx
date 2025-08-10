'use client';

import { useState, useEffect } from 'react';
import { Modal, TextInput, Textarea, Select, Button, Stack, Group } from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { useUpdateBenchmarkTemplate } from '@/lib/hooks/useBenchmarkTemplates';
import { useQueryClient } from '@tanstack/react-query';
import type { BenchmarkTemplate } from '@ironlogic/shared';

interface EditBenchmarkTemplateModalProps {
  opened: boolean;
  onClose: () => void;
  template: BenchmarkTemplate;
}

interface FormData {
  name: string;
  notes: string;
  benchmarkType: 'Lift' | 'Other';
}

export function EditBenchmarkTemplateModal({ opened, onClose, template }: EditBenchmarkTemplateModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const queryClient = useQueryClient();
  const updateMutation = useUpdateBenchmarkTemplate();

  const form = useForm<FormData>({
    initialValues: {
      name: template.name,
      notes: template.notes || '',
      benchmarkType: template.benchmarkType,
    },
    validate: {
      name: (value) => (value.trim().length > 0 ? null : 'Template name is required'),
      benchmarkType: (value) => (value ? null : 'Benchmark type is required'),
    },
  });

  useEffect(() => {
    if (opened && template) {
      form.setValues({
        name: template.name,
        notes: template.notes || '',
        benchmarkType: template.benchmarkType,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opened, template]);

  const handleSubmit = async (values: FormData) => {
    setIsLoading(true);
    try {
      await updateMutation.mutateAsync({
        id: template.id,
        data: {
          name: values.name.trim(),
          notes: values.notes.trim() || undefined,
          benchmarkType: values.benchmarkType,
        },
      });

      notifications.show({
        title: 'Success',
        message: 'Benchmark template updated successfully',
        color: 'green',
      });

      // Manually invalidate cache to ensure immediate UI update
      queryClient.invalidateQueries({ queryKey: ['benchmark-templates'] });
      
      onClose();
    } catch (error: any) {
      notifications.show({
        title: 'Error',
        message: error.message || 'Failed to update benchmark template',
        color: 'red',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    form.reset();
    onClose();
  };

  return (
    <Modal
      opened={opened}
      onClose={handleClose}
      title="Edit Benchmark Template"
      size="md"
    >
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="md">
          <TextInput
            label="Template Name"
            placeholder="Enter template name"
            required
            {...form.getInputProps('name')}
          />

          <Select
            label="Benchmark Type"
            placeholder="Select benchmark type"
            required
            data={[
              { value: 'Lift', label: 'Lift' },
              { value: 'Other', label: 'Other' },
            ]}
            {...form.getInputProps('benchmarkType')}
          />

          <Textarea
            label="Notes"
            placeholder="Optional notes about this benchmark template"
            rows={3}
            {...form.getInputProps('notes')}
          />

          <Group justify="flex-end" mt="md">
            <Button variant="subtle" onClick={handleClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" loading={isLoading}>
              Update Template
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}