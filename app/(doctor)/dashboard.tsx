import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Alert,
} from 'react-native';
import { useAuth } from '@/src/context/authContext';
import { router } from 'expo-router';
import { getSecureItem, STORAGE_KEYS } from '@/src/utils/secureStorage';
import { getPatientHeatmapData } from '@/src/services/dataManager';
import { PatientHeatmapData } from '@/src/types';

// In production, this would be fetched from secure backend
// For demo: retrieve patient IDs from secure storage
async function getAvailablePatients(): Promise<string[]> {
  try {
    // In a real app, this would query a secure backend
    // For demo purposes, we'll check if any patient data exists
    const patientData = await getSecureItem(STORAGE_KEYS.GRID_DATA);
    if (patientData) {
      // Return demo patient IDs
      return ['pat-001', 'pat-002'];
    }
    return [];
  } catch {
    return [];
  }
}

export default function DoctorDashboard() {
  const { user, logout } = useAuth();
  const [patients, setPatients] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPatients();
  }, []);

  async function loadPatients() {
    try {
      const patientList = await getAvailablePatients();
      setPatients(patientList);
    } catch (error) {
      console.error('Error loading patients:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleViewPatient(patientId: string) {
    // Check if patient has data
    const heatmapData = await getPatientHeatmapData(patientId);
    if (!heatmapData || heatmapData.gridSummary.length === 0) {
      Alert.alert(
        'No Data',
        'This patient has no tracking data available. Data may have expired or tracking has not started.',
      );
      return;
    }

    router.push({
      pathname: '/(doctor)/patient-view',
      params: { patientId },
    });
  }

  function handleLogout() {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', onPress: logout },
    ]);
  }

  return (
    <ScrollView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white px-6 py-4 border-b border-gray-200">
        <View className="flex-row justify-between items-center">
          <View>
            <Text className="text-lg font-semibold text-gray-900">
              Doctor Dashboard
            </Text>
            <Text className="text-sm text-gray-600">{user?.username}</Text>
          </View>
          <TouchableOpacity
            onPress={handleLogout}
            className="px-4 py-2 bg-gray-100 rounded-lg"
          >
            <Text className="text-gray-700 font-medium">Logout</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Info Banner */}
      <View className="bg-blue-50 mx-4 mt-4 p-4 rounded-lg">
        <Text className="text-sm font-semibold text-blue-900 mb-2">
          Secure Patient View
        </Text>
        <Text className="text-xs text-blue-800 leading-5">
          You can view aggregated behavior heatmaps and summaries.{'\n'}
          Raw GPS data is never accessible.{'\n'}
          All patient data is encrypted and auto-expires after 24 hours.
        </Text>
      </View>

      {/* Patient List */}
      <View className="bg-white mx-4 mt-4 mb-6 rounded-lg shadow-sm">
        <View className="px-6 py-4 border-b border-gray-200">
          <Text className="text-xl font-bold text-gray-900">Patients</Text>
        </View>

        {loading ? (
          <View className="p-8 items-center">
            <Text className="text-gray-500">Loading patients...</Text>
          </View>
        ) : patients.length === 0 ? (
          <View className="p-8 items-center">
            <Text className="text-gray-500 text-center mb-2">
              No patients with tracking data available
            </Text>
            <Text className="text-xs text-gray-400 text-center">
              Patients will appear here once they start tracking
            </Text>
          </View>
        ) : (
          <FlatList
            data={patients}
            keyExtractor={(item) => item}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => handleViewPatient(item)}
                className="px-6 py-4 border-b border-gray-100 active:bg-gray-50"
              >
                <View className="flex-row justify-between items-center">
                  <View>
                    <Text className="text-base font-semibold text-gray-900">
                      Patient {item}
                    </Text>
                    <Text className="text-sm text-gray-500 mt-1">
                      Tap to view behavior analysis
                    </Text>
                  </View>
                  <Text className="text-gray-400 text-xl">›</Text>
                </View>
              </TouchableOpacity>
            )}
          />
        )}
      </View>

      {/* Demo Note */}
      <View className="mx-4 mb-6 p-4 bg-yellow-50 rounded-lg">
        <Text className="text-xs text-yellow-800">
          <Text className="font-semibold">Note:</Text> In production, this would
          connect to a secure backend to fetch authorized patient list. This demo
          shows available patients with tracking data.
        </Text>
      </View>
    </ScrollView>
  );
}

