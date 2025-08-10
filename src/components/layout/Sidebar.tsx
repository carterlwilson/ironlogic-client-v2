"use client";

import { NavLink, Stack, Text } from "@mantine/core";
import { 
  IconUsers, 
  IconBook, 
  IconActivity, 
  IconTrophy, 
  IconCalendar,
  IconBuilding,
  IconMapPin,
  IconUsersGroup,
  IconUser
} from "@tabler/icons-react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { getUserRole } from "@/lib/user-utils";

const allNavigationItems = [
  {
    label: "Gyms",
    href: "/gyms",
    icon: IconBuilding,
    roles: ["admin"],
  },
  {
    label: "Users",
    href: "/users",
    icon: IconUsers,
    roles: ["admin"],
  },
  {
    label: "Locations",
    href: "/locations",
    icon: IconMapPin,
    roles: ["admin", "gymowner"],
  },
  {
    label: "Programs", 
    href: "/programs",
    icon: IconBook,
    roles: ["admin", "gymowner"],
  },
  {
    label: "Activities",
    href: "/activities", 
    icon: IconActivity,
    roles: ["admin", "gymowner", "trainer"],
  },
  {
    label: "Schedule",
    href: "/schedule",
    icon: IconCalendar,
    roles: ["client"],
  },
  {
    label: "Benchmarks",
    href: "/benchmarks",
    icon: IconTrophy,
    roles: ["admin", "gymowner", "client"],
  },
  {
    label: "Coaches",
    href: "/coaches",
    icon: IconUser,
    roles: ["admin", "gymowner"],
  },
  {
    label: "Schedules",
    href: "/schedules",
    icon: IconCalendar,
    roles: ["admin", "gymowner", "trainer"],
  },
  {
    label: "Clients",
    href: "/clients",
    icon: IconUsersGroup,
    roles: ["admin", "gymowner"],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const userRole = getUserRole(user);

  const navigationItems = allNavigationItems.filter(item => 
    userRole && item.roles.includes(userRole)
  );

  return (
    <Stack gap="xs" p="md">
      <Text 
        size="lg" 
        fw={700} 
        c="forest.7" 
        mb="md"
        ta="center"
      >
        IronLogic
      </Text>
      
      {navigationItems.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href || 
          (item.href === '/locations' && pathname.startsWith('/locations'));
        
        return (
          <NavLink
            key={item.href}
            component={Link}
            href={item.href}
            label={item.label}
            leftSection={<Icon size="1.2rem" />}
            active={isActive}
            color="forest"
            variant="filled"
            styles={{
              root: {
                borderRadius: '6px',
                fontWeight: 500,
              },
              label: {
                fontSize: '14px',
              },
            }}
          />
        );
      })}
    </Stack>
  );
}