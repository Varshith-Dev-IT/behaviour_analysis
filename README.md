# Healthcare Behavior Analysis App

A privacy-first React Native mobile application for secure location-based behavior tracking in healthcare settings.

## Features

### Patient App
- 24-hour location behavior tracking
- Immediate conversion of GPS to anonymized grid cells (no raw data storage)
- On-device heatmap generation
- Automatic data expiry after 24 hours
- Encrypted local storage

### Doctor App
- Secure login with role-based access
- View patient behavior heatmaps and summaries
- No access to raw GPS data or movement trails
- Aggregated statistics only

## Security & Privacy

- **AES-256 Encryption**: All stored data is encrypted
- **Secure Storage**: Uses expo-secure-store (iOS Keychain/Android Keystore)
- **No Raw GPS Storage**: Coordinates immediately converted to grid cells
- **Auto-Expiry**: Patient data automatically deleted after 24 hours
- **Data Minimization**: Only aggregated time-spent data stored
- **Offline Capable**: Heatmap generation works without internet

## Tech Stack

- Expo (React Native) - Managed workflow
- TypeScript
- NativeWind (Tailwind CSS for React Native)
- expo-location - Background location tracking
- expo-task-manager - Background tasks
- expo-secure-store - Secure storage
- react-native-svg - SVG heatmap rendering

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

3. Run on iOS/Android:
```bash
npm run ios
# or
npm run android
```

## Demo Credentials

### Patient
- Username: `patient1`
- Password: `patient123`

### Doctor
- Username: `doctor1`
- Password: `secure123`

## Project Structure

```
├── app/                    # Expo Router screens
│   ├── (auth)/            # Authentication screens
│   ├── (patient)/         # Patient app screens
│   ├── (doctor)/          # Doctor app screens
│   └── _layout.tsx        # Root layout
├── src/
│   ├── components/        # Reusable components
│   │   ├── heatmapRenderer.tsx
│   │   └── roleGuard.tsx
│   ├── context/           # React contexts
│   │   └── authContext.tsx
│   ├── services/          # Business logic
│   │   ├── locationTracker.ts
│   │   └── dataManager.ts
│   ├── types/             # TypeScript types
│   │   └── index.ts
│   └── utils/             # Utilities
│       ├── encryption.ts
│       ├── gridMapper.ts
│       └── secureStorage.ts
└── global.css             # Tailwind CSS
```

## Important Notes

- **Location Permissions**: The app requires background location permissions
- **Data Privacy**: Raw GPS coordinates are never stored - only grid cell aggregations
- **Battery Usage**: Uses adaptive location updates (2-5 minute intervals) for efficiency
- **Production Considerations**: 
  - Replace demo authentication with secure backend API
  - Implement TLS 1.3 with certificate pinning for API calls
  - Add proper patient ID management system
  - Implement secure backend for doctor-patient associations

## License

This project is for demonstration purposes. Ensure compliance with HIPAA, GDPR, and local healthcare data regulations before production use.

