/**
 * Heatmap Renderer Component
 * 
 * Renders location heatmap using SVG (lightweight, no external map SDKs)
 * Heat intensity based on time spent in each grid cell
 * Works completely offline
 */

import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { PatientHeatmapData } from '../types';
import { gridCellToApproximateCenter, getCellSizeMeters } from '../utils/gridMapper';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface HeatmapRendererProps {
  data: PatientHeatmapData;
  width?: number;
  height?: number;
  precision?: number;
}

export function HeatmapRenderer({
  data,
  width = SCREEN_WIDTH - 40,
  height = SCREEN_HEIGHT * 0.6,
  precision = 6,
}: HeatmapRendererProps) {
  // Normalize time spent values for color intensity
  const maxMinutes = Math.max(...data.gridSummary.map(cell => cell.minutesSpent), 1);
  
  // Group cells by approximate geographic position for rendering
  // This is a simplified 2D projection - in production, use proper map projection
  const cellSize = getCellSizeMeters(precision);
  const scale = width / 360; // Approximate scale (degrees to pixels)

  // Render cells as rectangles
  const cells = data.gridSummary.map((cell, index) => {
    const intensity = cell.minutesSpent / maxMinutes; // 0 to 1
    
    // Get approximate center (for visualization only)
    const center = gridCellToApproximateCenter(cell.cellId, precision);
    
    // Project to screen coordinates (simple equirectangular projection)
    const x = ((center.longitude + 180) / 360) * width;
    const y = ((90 - center.latitude) / 180) * height;
    
    // Cell size in pixels (approximate)
    const pixelSize = (cellSize / 111000) * scale * 10; // Scale factor for visibility
    
    // Color gradient: blue (low) -> green -> yellow -> red (high)
    const color = getColorForIntensity(intensity);
    
    return (
      <Rect
        key={`${cell.cellId}-${index}`}
        x={x - pixelSize / 2}
        y={y - pixelSize / 2}
        width={pixelSize}
        height={pixelSize}
        fill={color}
        opacity={Math.max(0.3, intensity)} // Opacity based on intensity
      />
    );
  });

  return (
    <View style={styles.container}>
      <Svg width={width} height={height} style={styles.svg}>
        {cells}
      </Svg>
      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendRow}>
          <View style={[styles.legendColor, { backgroundColor: '#0000FF' }]} />
          <View style={[styles.legendColor, { backgroundColor: '#00FF00' }]} />
          <View style={[styles.legendColor, { backgroundColor: '#FFFF00' }]} />
          <View style={[styles.legendColor, { backgroundColor: '#FF0000' }]} />
        </View>
        <View style={styles.legendLabels}>
          <Text style={styles.legendText}>Low</Text>
          <Text style={styles.legendText}>High</Text>
        </View>
      </View>
    </View>
  );
}

/**
 * Maps intensity (0-1) to color
 * Blue = low activity, Red = high activity
 */
function getColorForIntensity(intensity: number): string {
  if (intensity < 0.25) {
    // Blue to Cyan
    const t = intensity / 0.25;
    const r = 0;
    const g = Math.round(t * 255);
    const b = 255;
    return `rgb(${r}, ${g}, ${b})`;
  } else if (intensity < 0.5) {
    // Cyan to Green
    const t = (intensity - 0.25) / 0.25;
    const r = 0;
    const g = 255;
    const b = Math.round((1 - t) * 255);
    return `rgb(${r}, ${g}, ${b})`;
  } else if (intensity < 0.75) {
    // Green to Yellow
    const t = (intensity - 0.5) / 0.25;
    const r = Math.round(t * 255);
    const g = 255;
    const b = 0;
    return `rgb(${r}, ${g}, ${b})`;
  } else {
    // Yellow to Red
    const t = (intensity - 0.75) / 0.25;
    const r = 255;
    const g = Math.round((1 - t) * 255);
    const b = 0;
    return `rgb(${r}, ${g}, ${b})`;
  }
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 10,
  },
  svg: {
    backgroundColor: '#ffffff',
    borderRadius: 4,
  },
  legend: {
    marginTop: 10,
    width: '100%',
    alignItems: 'center',
  },
  legendRow: {
    flexDirection: 'row',
    height: 20,
    width: '80%',
  },
  legendColor: {
    flex: 1,
    height: '100%',
  },
  legendLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '80%',
    marginTop: 5,
  },
  legendText: {
    fontSize: 12,
    color: '#666',
  },
});

