/**
 * Data Management Service
 * 
 * Handles auto-expiry of patient data after 24 hours
 * Implements HIPAA/GDPR data minimization principles
 */

import { getSecureItem, removeSecureItem, STORAGE_KEYS } from '../utils/secureStorage';
import { TrackingSession, PatientHeatmapData } from '../types';
import { getTrackingSession } from './locationTracker';

const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

/**
 * Checks and cleans up expired patient data
 * Should be called periodically (on app start, after tracking stops)
 */
export async function cleanupExpiredData(): Promise<void> {
  try {
    const expiryStr = await getSecureItem(STORAGE_KEYS.EXPIRY_TIMESTAMP);
    if (!expiryStr) return; // No data to expire

    const expiryTime = parseInt(expiryStr);
    const now = Date.now();

    if (now >= expiryTime) {
      // Data has expired - delete all patient tracking data
      await removeSecureItem(STORAGE_KEYS.GRID_DATA);
      await removeSecureItem(STORAGE_KEYS.TRACKING_START_TIME);
      await removeSecureItem(STORAGE_KEYS.EXPIRY_TIMESTAMP);
      console.log('Expired patient data cleaned up');
    }
  } catch (error) {
    console.error('Error cleaning up expired data:', error);
  }
}

/**
 * Converts tracking session to heatmap data format for doctor viewing
 * Only includes aggregated statistics - no raw location data
 */
export async function getPatientHeatmapData(patientId: string): Promise<PatientHeatmapData | null> {
  try {
    const session = await getTrackingSession();
    if (!session) return null;

    // Convert grid data to summary
    const gridSummary = Array.from(session.gridData.values())
      .map(cell => ({
        cellId: cell.cellId,
        minutesSpent: Math.floor(cell.totalSeconds / 60),
      }))
      .filter(cell => cell.minutesSpent > 0) // Only include cells with time spent
      .sort((a, b) => b.minutesSpent - a.minutesSpent); // Sort by time spent

    const totalMinutes = gridSummary.reduce((sum, cell) => sum + cell.minutesSpent, 0);

    return {
      patientId,
      sessionStart: session.startTime,
      sessionEnd: session.endTime || Date.now(),
      gridSummary,
      totalLocations: gridSummary.length,
      totalMinutes,
    };
  } catch (error) {
    console.error('Error getting patient heatmap data:', error);
    return null;
  }
}

/**
 * Gets time remaining before data expiry
 */
export async function getTimeRemaining(): Promise<number | null> {
  try {
    const expiryStr = await getSecureItem(STORAGE_KEYS.EXPIRY_TIMESTAMP);
    if (!expiryStr) return null;

    const expiryTime = parseInt(expiryStr);
    const now = Date.now();
    const remaining = expiryTime - now;

    return remaining > 0 ? remaining : 0;
  } catch {
    return null;
  }
}

/**
 * Formats time remaining as human-readable string
 */
export function formatTimeRemaining(ms: number): string {
  if (ms <= 0) return 'Expired';
  
  const hours = Math.floor(ms / (1000 * 60 * 60));
  const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
  
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}

