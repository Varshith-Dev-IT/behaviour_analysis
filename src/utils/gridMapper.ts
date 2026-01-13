/**
 * Grid Mapping Utilities
 * 
 * Converts GPS coordinates to anonymized grid cells
 * Uses geohash-like encoding to create discrete location buckets
 * 
 * Privacy: Raw lat/lng are never stored, only grid cell identifiers
 */

export interface GridCell {
  id: string; // Grid cell identifier (geohash-like)
  precision: number; // Grid precision level (higher = finer grid)
}

/**
 * Grid precision levels:
 * - Level 6: ~610m x 610m cells (appropriate for behavior analysis)
 * - Level 7: ~76m x 153m cells (more precise)
 * - Level 8: ~19m x 19m cells (very precise, use sparingly)
 */
const DEFAULT_PRECISION = 6;
const EARTH_RADIUS_KM = 6371;

/**
 * Converts latitude/longitude to a grid cell identifier
 * Uses a simple grid hashing algorithm (geohash-inspired)
 * 
 * Privacy: Output is anonymized - no raw coordinates stored
 */
export function coordinatesToGridCell(
  latitude: number,
  longitude: number,
  precision: number = DEFAULT_PRECISION
): GridCell {
  // Normalize coordinates to 0-1 range
  const latRange = [-90, 90];
  const lngRange = [-180, 180];
  
  const normalizedLat = (latitude - latRange[0]) / (latRange[1] - latRange[0]);
  const normalizedLng = (longitude - lngRange[0]) / (lngRange[1] - lngRange[0]);
  
  // Create grid cell by quantizing coordinates
  const latCell = Math.floor(normalizedLat * Math.pow(2, precision));
  const lngCell = Math.floor(normalizedLng * Math.pow(2, precision));
  
  // Generate unique cell identifier (interleaved encoding for spatial locality)
  const cellId = interleaveBits(latCell, lngCell, precision).toString(36);
  
  return {
    id: cellId,
    precision,
  };
}

/**
 * Interleaves bits from two numbers for better spatial locality
 * This ensures nearby cells have similar IDs (useful for heatmap rendering)
 */
function interleaveBits(x: number, y: number, bits: number): number {
  let result = 0;
  for (let i = 0; i < bits; i++) {
    result |= (x & (1 << i)) << i;
    result |= (y & (1 << i)) << (i + 1);
  }
  return result;
}

/**
 * Gets approximate cell size in meters
 * Useful for displaying grid resolution to users
 */
export function getCellSizeMeters(precision: number): number {
  // Approximate cell size based on precision level
  // At equator, ~111km per degree
  const latSize = (180 / Math.pow(2, precision)) * 111000;
  return Math.round(latSize);
}

/**
 * Calculates approximate center point of a grid cell (for visualization only)
 * NOTE: This is reverse-engineered and approximate - we never store actual coordinates
 */
export function gridCellToApproximateCenter(cellId: string, precision: number): {
  latitude: number;
  longitude: number;
} {
  // Reverse the interleaving process
  const cellNumber = parseInt(cellId, 36);
  const { x: latCell, y: lngCell } = deinterleaveBits(cellNumber, precision);
  
  // Convert back to coordinates (approximate center)
  const latRange = [-90, 90];
  const lngRange = [-180, 180];
  
  const latitude = latRange[0] + ((latCell + 0.5) / Math.pow(2, precision)) * (latRange[1] - latRange[0]);
  const longitude = lngRange[0] + ((lngCell + 0.5) / Math.pow(2, precision)) * (lngRange[1] - lngRange[0]);
  
  return { latitude, longitude };
}

function deinterleaveBits(interleaved: number, bits: number): { x: number; y: number } {
  let x = 0;
  let y = 0;
  
  for (let i = 0; i < bits; i++) {
    x |= (interleaved & (1 << (i * 2))) >> i;
    y |= (interleaved & (1 << (i * 2 + 1))) >> (i + 1);
  }
  
  return { x, y };
}

