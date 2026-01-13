/**
 * Type definitions for the application
 */

export type UserRole = 'patient' | 'doctor';

export interface User {
  id: string;
  role: UserRole;
  username: string;
  // No other PII stored
}

export interface GridTimeData {
  cellId: string;
  totalSeconds: number; // Total time spent in this cell
  lastUpdate: number; // Timestamp of last update
}

export interface TrackingSession {
  startTime: number;
  endTime?: number;
  gridData: Map<string, GridTimeData>; // cellId -> time data
  isActive: boolean;
}

export interface PatientHeatmapData {
  patientId: string;
  sessionStart: number;
  sessionEnd: number;
  gridSummary: Array<{
    cellId: string;
    minutesSpent: number;
  }>;
  totalLocations: number;
  totalMinutes: number;
}

export interface AuthToken {
  token: string;
  role: UserRole;
  userId: string;
  expiresAt: number;
}

