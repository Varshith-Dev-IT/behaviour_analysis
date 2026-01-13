import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useAuth } from '@/src/context/authContext';
import { startTracking, stopTracking, isTrackingActive, getTrackingSession } from '@/src/services/locationTracker';
import { getTimeRemaining, formatTimeRemaining, cleanupExpiredData } from '@/src/services/dataManager';
import { HeatmapRenderer } from '@/src/components/heatmapRenderer';
import { getPatientHeatmapData } from '@/src/services/dataManager';
import { PatientHeatmapData } from '@/src/types';

export default function PatientTrackingScreen() {
  const { user, logout } = useAuth();
  const [tracking, setTracking] = useState(false);
  const [loading, setLoading] = useState(true);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [heatmapData, setHeatmapData] = useState<PatientHeatmapData | null>(null);

  useEffect(() => {
    checkTrackingStatus();
    const interval = setInterval(updateTimeRemaining, 60000); // Update every minute
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (tracking) {
      const interval = setInterval(updateHeatmap, 30000); // Update heatmap every 30s
      updateTimeRemaining();
      return () => clearInterval(interval);
    }
  }, [tracking]);

  async function checkTrackingStatus() {
    try {
      await cleanupExpiredData();
      const active = await isTrackingActive();
      setTracking(active);
      
      if (active) {
        await updateHeatmap();
        await updateTimeRemaining();
      }
    } catch (error) {
      console.error('Error checking tracking status:', error);
    } finally {
      setLoading(false);
    }
  }

  async function updateTimeRemaining() {
    const remaining = await getTimeRemaining();
    setTimeRemaining(remaining);
  }

  async function updateHeatmap() {
    if (!user) return;
    const data = await getPatientHeatmapData(user.id);
    setHeatmapData(data);
  }

  async function handleStartTracking() {
    try {
      setLoading(true);
      const success = await startTracking();
      
      if (success) {
        setTracking(true);
        Alert.alert(
          'Tracking Started',
          'Location tracking has started. Data will automatically expire after 24 hours.',
        );
        await updateHeatmap();
      } else {
        Alert.alert(
          'Permission Required',
          'Please grant location permissions to start tracking.',
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to start tracking');
    } finally {
      setLoading(false);
    }
  }

  async function handleStopTracking() {
    Alert.alert(
      'Stop Tracking?',
      'This will end your current tracking session. You can start a new session anytime.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Stop',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            await stopTracking();
            setTracking(false);
            await updateHeatmap();
            setLoading(false);
          },
        },
      ],
    );
  }

  async function handleLogout() {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        onPress: async () => {
          if (tracking) {
            await stopTracking();
          }
          await logout();
        },
      },
    ]);
  }

  if (loading && !tracking) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white px-6 py-4 border-b border-gray-200">
        <View className="flex-row justify-between items-center">
          <View>
            <Text className="text-lg font-semibold text-gray-900">
              Patient Dashboard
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

      {/* Tracking Status */}
      <View className="bg-white mx-4 mt-4 p-6 rounded-lg shadow-sm">
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-xl font-bold text-gray-900">Tracking Status</Text>
          <View
            className={`px-3 py-1 rounded-full ${
              tracking ? 'bg-green-100' : 'bg-gray-100'
            }`}
          >
            <Text
              className={`font-semibold ${
                tracking ? 'text-green-700' : 'text-gray-700'
              }`}
            >
              {tracking ? 'Active' : 'Inactive'}
            </Text>
          </View>
        </View>

        {tracking && timeRemaining !== null && (
          <View className="mb-4 p-3 bg-blue-50 rounded-lg">
            <Text className="text-sm text-gray-600 mb-1">Time Remaining</Text>
            <Text className="text-lg font-semibold text-blue-700">
              {formatTimeRemaining(timeRemaining)}
            </Text>
          </View>
        )}

        {!tracking ? (
          <TouchableOpacity
            onPress={handleStartTracking}
            disabled={loading}
            className="bg-blue-600 rounded-lg py-4"
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white text-center font-semibold text-base">
                Start Tracking
              </Text>
            )}
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={handleStopTracking}
            disabled={loading}
            className="bg-red-600 rounded-lg py-4"
          >
            <Text className="text-white text-center font-semibold text-base">
              Stop Tracking
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Privacy Notice */}
      <View className="bg-blue-50 mx-4 mt-4 p-4 rounded-lg">
        <Text className="text-sm font-semibold text-blue-900 mb-2">
          Privacy & Security
        </Text>
        <Text className="text-xs text-blue-800 leading-5">
          • Your location is converted to anonymous grid cells immediately{'\n'}
          • Raw GPS coordinates are never stored{'\n'}
          • All data is encrypted with AES-256{'\n'}
          • Data automatically expires after 24 hours{'\n'}
          • No data is transmitted without your consent
        </Text>
      </View>

      {/* Heatmap Preview */}
      {heatmapData && heatmapData.gridSummary.length > 0 && (
        <View className="bg-white mx-4 mt-4 mb-6 p-6 rounded-lg shadow-sm">
          <Text className="text-xl font-bold text-gray-900 mb-4">
            Behavior Heatmap
          </Text>
          <Text className="text-sm text-gray-600 mb-4">
            Visual representation of time spent in different locations
          </Text>
          <HeatmapRenderer data={heatmapData} />
          
          {/* Summary Stats */}
          <View className="mt-4 pt-4 border-t border-gray-200">
            <View className="flex-row justify-between mb-2">
              <Text className="text-gray-600">Total Locations:</Text>
              <Text className="font-semibold text-gray-900">
                {heatmapData.totalLocations}
              </Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-gray-600">Total Time:</Text>
              <Text className="font-semibold text-gray-900">
                {Math.floor(heatmapData.totalMinutes / 60)}h{' '}
                {heatmapData.totalMinutes % 60}m
              </Text>
            </View>
          </View>
        </View>
      )}

      {tracking && (!heatmapData || heatmapData.gridSummary.length === 0) && (
        <View className="bg-white mx-4 mt-4 mb-6 p-6 rounded-lg">
          <Text className="text-center text-gray-500">
            Collecting location data... Heatmap will appear once data is available.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

