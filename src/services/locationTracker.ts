/**
 * Location Tracking Service
 * 
 * Implements privacy-first background location tracking:
 * - Adaptive interval (2-5 minutes)
 * - Immediate grid cell conversion (no raw GPS storage)
 * - Automatic aggregation of time spent per cell
 * - Battery-efficient background updates
 */

import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { coordinatesToGridCell, GridCell } from '../utils/gridMapper';
import { getSecureItem, setSecureItem, STORAGE_KEYS } from '../utils/secureStorage';
import { TrackingSession, GridTimeData } from '../types';

const LOCATION_TASK_NAME = 'background-location-task';
const MIN_INTERVAL_MS = 2 * 60 * 1000; // 2 minutes
const MAX_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes

// Adaptive interval based on movement
let currentInterval = MIN_INTERVAL_MS;
let lastGridCell: string | null = null;

/**
 * Background location task handler
 * This runs even when app is in background
 */
TaskManager.defineTask(LOCATION_TASK_NAME, async ({ data, error }) => {
  if (error) {
    console.error('Location task error:', error);
    return;
  }

  if (data) {
    const locations = data.locations as Location.LocationObject[];
    if (locations && locations.length > 0) {
      const location = locations[0];
      await processLocationUpdate(location.coords.latitude, location.coords.longitude);
    }
  }
});

/**
 * Processes a location update
 * CRITICAL: Raw coordinates are immediately discarded after grid conversion
 */
async function processLocationUpdate(latitude: number, longitude: number): Promise<void> {
  try {
    // Convert to grid cell immediately (no raw storage)
    const gridCell = coordinatesToGridCell(latitude, longitude);
    
    // Raw coordinates are now out of scope and will be garbage collected
    // No trace of lat/lng remains
    
    // Load existing session data
    const sessionDataStr = await getSecureItem(STORAGE_KEYS.GRID_DATA);
    let session: TrackingSession;

    if (sessionDataStr) {
      session = JSON.parse(sessionDataStr);
      // Convert Map from JSON
      session.gridData = new Map(Object.entries(session.gridData));
    } else {
      // Create new session
      const startTime = Date.now();
      session = {
        startTime,
        gridData: new Map<string, GridTimeData>(),
        isActive: true,
      };
      await setSecureItem(STORAGE_KEYS.TRACKING_START_TIME, startTime.toString());
      await setSecureItem(STORAGE_KEYS.EXPIRY_TIMESTAMP, (startTime + 24 * 60 * 60 * 1000).toString());
    }

    // Update grid cell time tracking
    const now = Date.now();
    const existing = session.gridData.get(gridCell.id);

    if (existing) {
      // If same cell, add time since last update
      if (lastGridCell === gridCell.id) {
        const timeDelta = now - existing.lastUpdate;
        existing.totalSeconds += Math.floor(timeDelta / 1000);
      }
      existing.lastUpdate = now;
    } else {
      // New cell
      session.gridData.set(gridCell.id, {
        cellId: gridCell.id,
        totalSeconds: 0, // Start at 0, will accumulate
        lastUpdate: now,
      });
    }

    // Adaptive interval: if user is stationary, increase interval
    if (lastGridCell === gridCell.id) {
      currentInterval = Math.min(currentInterval + 30000, MAX_INTERVAL_MS); // Slower when stationary
    } else {
      currentInterval = MIN_INTERVAL_MS; // Faster when moving
    }

    lastGridCell = gridCell.id;

    // Save encrypted session data
    const sessionJson = {
      ...session,
      gridData: Object.fromEntries(session.gridData), // Convert Map to object for JSON
    };
    await setSecureItem(STORAGE_KEYS.GRID_DATA, JSON.stringify(sessionJson));

    // Check if 24 hours have passed
    const startTime = await getSecureItem(STORAGE_KEYS.TRACKING_START_TIME);
    if (startTime) {
      const elapsed = now - parseInt(startTime);
      if (elapsed >= 24 * 60 * 60 * 1000) {
        await stopTracking();
      }
    }
  } catch (error) {
    console.error('Error processing location update:', error);
  }
}

/**
 * Starts background location tracking
 */
export async function startTracking(): Promise<boolean> {
  try {
    // Request permissions
    const { status } = await Location.requestBackgroundPermissionsAsync();
    if (status !== 'granted') {
      console.error('Background location permission denied');
      return false;
    }

    // Check foreground permission too
    const foregroundStatus = await Location.getForegroundPermissionsAsync();
    if (!foregroundStatus.granted) {
      await Location.requestForegroundPermissionsAsync();
    }

    // Initialize session
    const startTime = Date.now();
    const session: TrackingSession = {
      startTime,
      gridData: new Map(),
      isActive: true,
    };

    await setSecureItem(STORAGE_KEYS.TRACKING_START_TIME, startTime.toString());
    await setSecureItem(STORAGE_KEYS.EXPIRY_TIMESTAMP, (startTime + 24 * 60 * 60 * 1000).toString());
    await setSecureItem(STORAGE_KEYS.GRID_DATA, JSON.stringify({
      ...session,
      gridData: {},
    }));

    // Start background location updates
    await Location.startLocationUpdatesAsync(LOCATION_TASK_NAME, {
      accuracy: Location.Accuracy.Balanced, // Balance between accuracy and battery
      timeInterval: currentInterval,
      distanceInterval: 50, // Update every 50 meters (helps with battery)
      foregroundService: {
        notificationTitle: 'Location Tracking',
        notificationBody: 'Tracking your behavior patterns',
      },
      pausesUpdatesAutomatically: false,
      deferredUpdatesInterval: 0,
    });

    return true;
  } catch (error) {
    console.error('Error starting tracking:', error);
    return false;
  }
}

/**
 * Stops background location tracking
 */
export async function stopTracking(): Promise<void> {
  try {
    await Location.stopLocationUpdatesAsync(LOCATION_TASK_NAME);
    
    // Mark session as inactive
    const sessionDataStr = await getSecureItem(STORAGE_KEYS.GRID_DATA);
    if (sessionDataStr) {
      const session = JSON.parse(sessionDataStr);
      session.isActive = false;
      session.endTime = Date.now();
      await setSecureItem(STORAGE_KEYS.GRID_DATA, JSON.stringify(session));
    }
  } catch (error) {
    console.error('Error stopping tracking:', error);
  }
}

/**
 * Gets current tracking session data
 */
export async function getTrackingSession(): Promise<TrackingSession | null> {
  try {
    const sessionDataStr = await getSecureItem(STORAGE_KEYS.GRID_DATA);
    if (!sessionDataStr) return null;

    const session = JSON.parse(sessionDataStr);
    session.gridData = new Map(Object.entries(session.gridData));
    return session as TrackingSession;
  } catch (error) {
    console.error('Error getting tracking session:', error);
    return null;
  }
}

/**
 * Checks if tracking is currently active
 */
export async function isTrackingActive(): Promise<boolean> {
  try {
    const hasStarted = await getSecureItem(STORAGE_KEYS.TRACKING_START_TIME);
    if (!hasStarted) return false;

    const session = await getTrackingSession();
    return session?.isActive ?? false;
  } catch {
    return false;
  }
}

