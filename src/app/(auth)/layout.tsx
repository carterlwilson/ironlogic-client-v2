import { Center, Container } from "@mantine/core";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Center 
      h="100vh" 
      style={{ 
        backgroundColor: '#f8f9fa',
        backgroundImage: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)'
      }}
    >
      <Container size="xs" px="md">
        {children}
      </Container>
    </Center>
  );
}