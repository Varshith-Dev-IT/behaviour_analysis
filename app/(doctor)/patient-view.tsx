import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useAuth } from '@/src/context/authContext';
import { getPatientHeatmapData } from '@/src/services/dataManager';
import { HeatmapRenderer } from '@/src/components/heatmapRenderer';
import { PatientHeatmapData } from '@/src/types';

export default function PatientViewScreen() {
  const { user } = useAuth();
  const { patientId } = useLocalSearchParams<{ patientId: string }>();
  const [heatmapData, setHeatmapData] = useState<PatientHeatmapData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPatientData();
  }, [patientId]);

  async function loadPatientData() {
    if (!patientId) {
      Alert.alert('Error', 'Patient ID not provided');
      router.back();
      return;
    }

    try {
      setLoading(true);
      const data = await getPatientHeatmapData(patientId);
      
      if (!data || data.gridSummary.length === 0) {
        Alert.alert(
          'No Data',
          'No tracking data available for this patient. Data may have expired.',
          [{ text: 'OK', onPress: () => router.back() }],
        );
        return;
      }

      setHeatmapData(data);
    } catch (error) {
      console.error('Error loading patient data:', error);
      Alert.alert('Error', 'Failed to load patient data');
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color="#2563eb" />
        <Text className="mt-4 text-gray-600">Loading patient data...</Text>
      </View>
    );
  }

  if (!heatmapData) {
    return (
      <View className="flex-1 justify-center items-center bg-white px-6">
        <Text className="text-center text-gray-600">
          No data available for this patient
        </Text>
        <TouchableOpacity
          onPress={() => router.back()}
          className="mt-4 px-6 py-3 bg-blue-600 rounded-lg"
        >
          <Text className="text-white font-semibold">Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const sessionDurationHours = Math.floor(
    (heatmapData.sessionEnd - heatmapData.sessionStart) / (1000 * 60 * 60),
  );
  const sessionDurationMinutes = Math.floor(
    ((heatmapData.sessionEnd - heatmapData.sessionStart) % (1000 * 60 * 60)) / (1000 * 60),
  );

  return (
    <ScrollView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white px-6 py-4 border-b border-gray-200">
        <View className="flex-row items-center mb-2">
          <TouchableOpacity onPress={() => router.back()} className="mr-4">
            <Text className="text-2xl text-gray-600">‹</Text>
          </TouchableOpacity>
          <Text className="text-lg font-semibold text-gray-900">
            Patient {patientId}
          </Text>
        </View>
      </View>

      {/* Security Notice */}
      <View className="bg-green-50 mx-4 mt-4 p-4 rounded-lg">
        <Text className="text-sm font-semibold text-green-900 mb-1">
          ✓ Privacy Protected
        </Text>
        <Text className="text-xs text-green-800 leading-4">
          This view only shows aggregated behavior patterns. No raw GPS
          coordinates, timestamps, or movement trails are accessible.
        </Text>
      </View>

      {/* Summary Statistics */}
      <View className="bg-white mx-4 mt-4 p-6 rounded-lg shadow-sm">
        <Text className="text-xl font-bold text-gray-900 mb-4">
          Behavior Summary
        </Text>

        <View className="space-y-3">
          <View className="flex-row justify-between py-3 border-b border-gray-100">
            <Text className="text-gray-600">Session Duration:</Text>
            <Text className="font-semibold text-gray-900">
              {sessionDurationHours}h {sessionDurationMinutes}m
            </Text>
          </View>

          <View className="flex-row justify-between py-3 border-b border-gray-100">
            <Text className="text-gray-600">Unique Locations:</Text>
            <Text className="font-semibold text-gray-900">
              {heatmapData.totalLocations}
            </Text>
          </View>

          <View className="flex-row justify-between py-3 border-b border-gray-100">
            <Text className="text-gray-600">Total Tracked Time:</Text>
            <Text className="font-semibold text-gray-900">
              {Math.floor(heatmapData.totalMinutes / 60)}h{' '}
              {heatmapData.totalMinutes % 60}m
            </Text>
          </View>

          <View className="flex-row justify-between py-3">
            <Text className="text-gray-600">Session Start:</Text>
            <Text className="font-semibold text-gray-900">
              {new Date(heatmapData.sessionStart).toLocaleDateString()}
            </Text>
          </View>
        </View>
      </View>

      {/* Heatmap */}
      <View className="bg-white mx-4 mt-4 mb-6 p-6 rounded-lg shadow-sm">
        <Text className="text-xl font-bold text-gray-900 mb-2">
          Location Heatmap
        </Text>
        <Text className="text-sm text-gray-600 mb-4">
          Heat intensity represents time spent in each location
        </Text>
        <HeatmapRenderer data={heatmapData} />

        {/* Top Locations */}
        {heatmapData.gridSummary.length > 0 && (
          <View className="mt-6 pt-6 border-t border-gray-200">
            <Text className="text-lg font-semibold text-gray-900 mb-4">
              Top Locations
            </Text>
            {heatmapData.gridSummary.slice(0, 5).map((cell, index) => (
              <View
                key={cell.cellId}
                className="flex-row justify-between py-2 border-b border-gray-100"
              >
                <Text className="text-gray-600">
                  #{index + 1} Location {cell.cellId.slice(0, 8)}...
                </Text>
                <Text className="font-semibold text-gray-900">
                  {cell.minutesSpent}m
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

