import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useAuth } from '@/src/context/authContext';
import { UserRole } from '@/src/types';

export default function LoginScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('patient');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert('Error', 'Please enter username and password');
      return;
    }

    setLoading(true);
    try {
      const success = await login(username, password, role);
      if (!success) {
        Alert.alert('Login Failed', 'Invalid credentials. Please try again.');
      }
    } catch (error) {
      Alert.alert('Error', 'An error occurred during login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-white"
    >
      <View className="flex-1 justify-center px-6">
        <Text className="text-3xl font-bold text-center mb-2 text-gray-900">
          Healthcare Behavior Analysis
        </Text>
        <Text className="text-center text-gray-600 mb-8">
          Secure location-based behavior tracking
        </Text>

        {/* Role Selection */}
        <View className="flex-row mb-6 bg-gray-100 rounded-lg p-1">
          <TouchableOpacity
            onPress={() => setRole('patient')}
            className={`flex-1 py-3 rounded-md ${
              role === 'patient' ? 'bg-blue-600' : 'bg-transparent'
            }`}
          >
            <Text
              className={`text-center font-semibold ${
                role === 'patient' ? 'text-white' : 'text-gray-700'
              }`}
            >
              Patient
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setRole('doctor')}
            className={`flex-1 py-3 rounded-md ${
              role === 'doctor' ? 'bg-blue-600' : 'bg-transparent'
            }`}
          >
            <Text
              className={`text-center font-semibold ${
                role === 'doctor' ? 'text-white' : 'text-gray-700'
              }`}
            >
              Doctor
            </Text>
          </TouchableOpacity>
        </View>

        {/* Username Input */}
        <TextInput
          className="border border-gray-300 rounded-lg px-4 py-3 mb-4 text-base"
          placeholder="Username"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          autoCorrect={false}
        />

        {/* Password Input */}
        <TextInput
          className="border border-gray-300 rounded-lg px-4 py-3 mb-6 text-base"
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
        />

        {/* Login Button */}
        <TouchableOpacity
          onPress={handleLogin}
          disabled={loading}
          className="bg-blue-600 rounded-lg py-4 mb-4"
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white text-center font-semibold text-base">
              Login
            </Text>
          )}
        </TouchableOpacity>

        {/* Demo Credentials Hint */}
        <View className="mt-8 p-4 bg-blue-50 rounded-lg">
          <Text className="text-sm text-gray-700 font-semibold mb-2">
            Demo Credentials:
          </Text>
          <Text className="text-xs text-gray-600 mb-1">
            Patient: patient1 / patient123
          </Text>
          <Text className="text-xs text-gray-600">
            Doctor: doctor1 / secure123
          </Text>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

