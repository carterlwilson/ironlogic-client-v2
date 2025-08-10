import { 
  Card, 
  Text, 
  Stack, 
  Group, 
  Grid,
  Alert
} from '@mantine/core';
import { IconMapPin, IconBuilding } from '@tabler/icons-react';
import { GymLocation } from '@/types/admin';

interface GymLocationsTabProps {
  locations: GymLocation[];
}

export function GymLocationsTab({ locations }: GymLocationsTabProps) {
  if (locations.length === 0) {
    return (
      <Stack gap="lg" mt="md">
        <Alert 
          icon={<IconMapPin size="1rem" />} 
          title="No Locations" 
          color="blue"
          variant="light"
        >
          This gym doesn't have any locations configured yet.
        </Alert>
      </Stack>
    );
  }

  return (
    <Stack gap="lg" mt="md">
      <Stack gap="xs">
        <Text fw={600} size="lg" c="gray.8">
          Gym Locations
        </Text>
        <Text size="sm" c="gray.6">
          View all physical locations for this gym. Location details are read-only.
        </Text>
      </Stack>

      <Grid>
        {locations.map((location) => (
          <Grid.Col key={location.id} span={{ base: 12, md: 6 }}>
            <Card shadow="sm" padding="lg" radius="md" withBorder>
              <Stack gap="md">
                <Group gap="xs" align="center">
                  <IconBuilding size="1.2rem" color="var(--mantine-color-forest-6)" />
                  <Text fw={600} size="md" c="gray.8">
                    {location.name}
                  </Text>
                </Group>

                <Group gap="xs" align="flex-start">
                  <IconMapPin size="1rem" color="var(--mantine-color-gray-6)" style={{ marginTop: 2 }} />
                  <Text size="sm" c="gray.6" style={{ flex: 1 }}>
                    {location.address}
                  </Text>
                </Group>

                <Group justify="space-between" align="center" pt="xs">
                  <Text size="xs" c="gray.5" fw={500}>
                    Location ID: {location.id}
                  </Text>
                </Group>
              </Stack>
            </Card>
          </Grid.Col>
        ))}
      </Grid>
    </Stack>
  );
}