import { Stack } from 'expo-router';
import { AuthProvider } from '@/src/context/authContext';
import '../global.css';

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(patient)" />
        <Stack.Screen name="(doctor)" />
      </Stack>
    </AuthProvider>
  );
}
