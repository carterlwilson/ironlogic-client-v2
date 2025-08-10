"use client";

import { 
  Title, 
  Text, 
  Card, 
  Grid, 
  Stack, 
  Badge, 
  Button, 
  Group,
  LoadingOverlay 
} from "@mantine/core";
import { 
  IconUsers, 
  IconCalendar, 
  IconSettings, 
  IconBook 
} from "@tabler/icons-react";
import { useAuth } from "@/contexts/AuthContext";

export default function DashboardPage() {
  const { user, isLoading } = useAuth();

  if (isLoading || !user) {
    return <LoadingOverlay visible />;
  }

  // Get current date for welcome message
  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long', 
    day: 'numeric'
  });

  return (
    <Stack gap="xl">
      {/* Welcome Section */}
      <Stack gap="sm">
        <Title order={1} size="h2" c="gray.8">
          Welcome back, {user.name}! 👋
        </Title>
        <Text c="gray.6" size="lg">
          {currentDate} • IronLogic Admin
        </Text>
      </Stack>

      {/* Info Cards */}
      <Grid>
        <Grid.Col span={{ base: 12, sm: 6, lg: 4 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Stack gap="sm">
              <Group justify="space-between">
                <Text fw={600} size="lg">Your Role</Text>
                <Badge color="forest" variant="light" size="lg" radius="sm">
                  admin
                </Badge>
              </Group>
              <Text c="gray.6" size="sm">
                You have admin access to all gym management features.
              </Text>
            </Stack>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 6, lg: 4 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Stack gap="sm">
              <Text fw={600} size="lg">System Access</Text>
              <Text c="gray.6" size="sm">
                Global admin dashboard
              </Text>
              <Text c="gray.5" size="xs">
                Manage all gym operations
              </Text>
            </Stack>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 6, lg: 4 }}>
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Stack gap="md">
              <Text fw={600} size="lg">Quick Actions</Text>
              
              <Stack gap="xs">
                <Button 
                  variant="light" 
                  color="forest" 
                  leftSection={<IconUsers size="1rem" />}
                  fullWidth
                  justify="start"
                >
                  Manage Clients
                </Button>
                <Button 
                  variant="light" 
                  color="forest" 
                  leftSection={<IconCalendar size="1rem" />}
                  fullWidth
                  justify="start"
                >
                  View Schedules
                </Button>
                <Button 
                  variant="light" 
                  color="forest" 
                  leftSection={<IconSettings size="1rem" />}
                  fullWidth
                  justify="start"
                >
                  System Settings
                </Button>
              </Stack>
            </Stack>
          </Card>
        </Grid.Col>
      </Grid>

      {/* Placeholder Content */}
      <Card shadow="sm" padding="xl" radius="md" withBorder>
        <Stack gap="md" ta="center">
          <Title order={3} c="gray.7">
            Dashboard Content Coming Soon
          </Title>
          <Text c="gray.6">
            This area will display analytics, recent activity, and important notifications 
            once the core gym management features are implemented.
          </Text>
          <Text c="gray.5" size="sm">
            Use the navigation menu to explore different sections of the application.
          </Text>
        </Stack>
      </Card>
    </Stack>
  );
}