# Project Structure

## Core Application Files

### Configuration
- `package.json` - Dependencies and scripts
- `tsconfig.json` - TypeScript configuration
- `app.json` - Expo configuration with permissions
- `babel.config.js` - Babel configuration with NativeWind
- `metro.config.js` - Metro bundler configuration
- `tailwind.config.js` - Tailwind CSS configuration
- `global.css` - Global Tailwind styles

### Entry Points
- `app/_layout.tsx` - Root layout with AuthProvider
- `app/index.tsx` - Initial routing logic

## Authentication (app/(auth)/)

- `app/(auth)/_layout.tsx` - Auth layout
- `app/(auth)/login.tsx` - Login screen with role selection

## Patient App (app/(patient)/)

- `app/(patient)/_layout.tsx` - Patient layout with role guard
- `app/(patient)/tracking.tsx` - Patient tracking dashboard

## Doctor App (app/(doctor)/)

- `app/(doctor)/_layout.tsx` - Doctor layout with role guard
- `app/(doctor)/dashboard.tsx` - Doctor dashboard with patient list
- `app/(doctor)/patient-view.tsx` - Individual patient heatmap view

## Core Security (src/utils/)

- `src/utils/encryption.ts` - AES-256-GCM encryption utilities
  - `generateEncryptionKey()` - Generate/store encryption key
  - `encryptData()` - Encrypt plaintext data
  - `decryptData()` - Decrypt encrypted data

- `src/utils/secureStorage.ts` - Secure storage wrapper
  - `setSecureItem()` - Store encrypted data
  - `getSecureItem()` - Retrieve and decrypt data
  - `removeSecureItem()` - Delete secure item
  - `clearSecureStorage()` - Clear all secure storage

- `src/utils/gridMapper.ts` - Location anonymization
  - `coordinatesToGridCell()` - Convert GPS to grid cell (PRIVACY: raw coords discarded)
  - `gridCellToApproximateCenter()` - Reverse for visualization only
  - `getCellSizeMeters()` - Get grid cell size

## Authentication & Authorization (src/context/, src/components/)

- `src/context/authContext.tsx` - Authentication context
  - `AuthProvider` - Auth state management
  - `useAuth()` - Hook to access auth state
  - `login()` - Authenticate user
  - `logout()` - Clear session

- `src/components/roleGuard.tsx` - Role-based access control
  - Protects routes based on user role
  - Redirects unauthorized users

## Location Tracking (src/services/)

- `src/services/locationTracker.ts` - Background location tracking
  - `startTracking()` - Start background location updates
  - `stopTracking()` - Stop tracking
  - `getTrackingSession()` - Get current session data
  - `isTrackingActive()` - Check tracking status
  - Background task: `LOCATION_TASK_NAME` - Processes location updates

- `src/services/dataManager.ts` - Data lifecycle management
  - `cleanupExpiredData()` - Delete expired patient data (24h)
  - `getPatientHeatmapData()` - Convert session to heatmap format
  - `getTimeRemaining()` - Get time until expiry
  - `formatTimeRemaining()` - Format time as string

## UI Components (src/components/)

- `src/components/heatmapRenderer.tsx` - SVG-based heatmap renderer
  - Renders heatmap from grid cell data
  - Uses react-native-svg (no external map SDKs)
  - Color gradient: Blue → Green → Yellow → Red
  - Works completely offline

## Type Definitions (src/types/)

- `src/types/index.ts` - TypeScript interfaces
  - `UserRole` - 'patient' | 'doctor'
  - `User` - User information
  - `GridTimeData` - Time spent in grid cell
  - `TrackingSession` - Tracking session data
  - `PatientHeatmapData` - Heatmap data format
  - `AuthToken` - Authentication token

- `src/types/global.d.ts` - Global type declarations
  - Crypto API types

## Documentation

- `README.md` - Project overview and setup
- `SECURITY.md` - Security implementation details
- `PROJECT_STRUCTURE.md` - This file

## Assets

- `assets/` - App icons, splash screens, favicon

## Key Security Features

1. **Encryption**: All data encrypted with AES-256-GCM
2. **Secure Storage**: Uses expo-secure-store (Keychain/Keystore)
3. **No Raw GPS**: Coordinates immediately converted to grid cells
4. **Auto-Expiry**: Data deleted after 24 hours
5. **Role-Based Access**: Separate patient/doctor flows
6. **Data Minimization**: Only aggregated statistics stored

## Data Flow

### Patient Tracking Flow
1. User logs in as Patient
2. Starts tracking → Background location updates begin
3. Location received → Immediately converted to grid cell
4. Raw coordinates discarded (garbage collected)
5. Grid cell time accumulated
6. Heatmap generated from grid data
7. After 24h → Auto-delete all patient data

### Doctor View Flow
1. User logs in as Doctor
2. Views patient list
3. Selects patient → Retrieves aggregated heatmap data
4. Views heatmap + statistics (no raw location data)
5. Data expires automatically after 24h

## Privacy Principles

- **No Raw GPS Storage**: Coordinates never persisted
- **Grid Anonymization**: Locations converted to ~610m cells
- **Time Aggregation**: Only time spent per cell stored
- **No Movement Trails**: No sequential location data
- **Auto-Expiry**: HIPAA/GDPR compliant retention
- **Encryption**: Defense in depth with AES-256

