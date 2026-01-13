# Security Implementation Guide

This document outlines the security measures implemented in the Healthcare Behavior Analysis app.

## Encryption Architecture

### AES-256-GCM Encryption
- All sensitive data is encrypted using AES-256 in GCM mode
- Each encryption operation uses a unique IV (Initialization Vector)
- Authentication tag prevents tampering
- Keys are stored in expo-secure-store (iOS Keychain/Android Keystore)

### Secure Storage Layer
- **expo-secure-store**: Uses platform-native secure storage
  - iOS: Keychain Services
  - Android: EncryptedSharedPreferences backed by Android Keystore
- Data is encrypted before storage (defense in depth)

## Location Privacy

### No Raw GPS Storage
- Raw latitude/longitude coordinates are **never stored**
- Coordinates are immediately converted to grid cells upon receipt
- Grid cells are anonymized identifiers with ~610m precision
- Original coordinates are garbage collected instantly

### Grid Cell System
- Uses geohash-inspired encoding
- Default precision: Level 6 (~610m x 610m cells)
- Cell identifiers cannot be reverse-engineered to exact locations
- Only aggregated time-spent data is stored

## Data Lifecycle

### Auto-Expiry
- All patient tracking data expires after 24 hours
- Automatic cleanup on app start and session end
- No manual data retention beyond 24-hour window

### Data Minimization
- Only stores: grid cell ID + time spent
- Does not store: timestamps, movement trails, precise locations
- Aggregated summaries for doctor view only

## Authentication

### Token-Based Auth
- Lightweight JWT-like tokens
- Tokens encrypted before storage
- 24-hour token expiration
- No third-party auth providers (no external dependencies)

### Role-Based Access Control
- Separate patient and doctor authentication
- Role guards prevent unauthorized access
- Doctor app cannot access raw location data

## Network Security (Production)

### TLS 1.3 with Certificate Pinning
- All API calls must use TLS 1.3
- Certificate pinning prevents MITM attacks
- Note: Demo version uses in-memory auth (replace with secure backend)

### No Analytics
- No analytics SDKs
- No telemetry
- No third-party tracking

## Code Security Best Practices

1. **No Hardcoded Secrets**: All keys generated at runtime
2. **Encrypted Storage**: All sensitive data encrypted
3. **Input Validation**: All user inputs validated
4. **Error Handling**: Errors logged without exposing sensitive data
5. **Minimal Dependencies**: Reduces attack surface

## Compliance Considerations

### HIPAA
- Data minimization: Only necessary data collected
- Access controls: Role-based access
- Encryption: At-rest and in-transit
- Audit logs: (Add in production)

### GDPR
- Right to deletion: Auto-expiry after 24h
- Data minimization: Only grid cells stored
- Purpose limitation: Behavior analysis only
- Storage limitation: 24-hour retention

## Production Checklist

- [ ] Replace demo auth with secure backend API
- [ ] Implement TLS 1.3 with certificate pinning
- [ ] Add audit logging
- [ ] Implement secure patient ID management
- [ ] Add rate limiting on auth endpoints
- [ ] Implement secure key rotation
- [ ] Add device fingerprinting for security
- [ ] Implement secure session management
- [ ] Add intrusion detection
- [ ] Regular security audits

## Threat Model

### Mitigated Threats
- ✅ Unauthorized access (authentication + RBAC)
- ✅ Data interception (encryption)
- ✅ Location tracking (grid anonymization)
- ✅ Data persistence (auto-expiry)
- ✅ Tampering (authenticated encryption)

### Remaining Considerations (Production)
- Network security (TLS 1.3 + pinning)
- Secure backend API
- Key management
- Audit logging
- Rate limiting

