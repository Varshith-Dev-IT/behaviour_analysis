import { Stack } from 'expo-router';
import { RoleGuard } from '@/src/components/roleGuard';

export default function DoctorLayout() {
  return (
    <RoleGuard allowedRoles={['doctor']}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="dashboard" />
        <Stack.Screen name="patient-view" />
      </Stack>
    </RoleGuard>
  );
}

