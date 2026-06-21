/**
 * BirdCLEF App — Confidence Bar Component
 * Animated horizontal progress bar showing prediction confidence
 */

import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Colors, BorderRadius, Typography, Spacing } from '../constants/theme';

interface ConfidenceBarProps {
  confidence: number; // 0 to 1
  label?: string;
  showPercentage?: boolean;
  height?: number;
  delay?: number; // Animation delay in ms
}

export function ConfidenceBar({
  confidence,
  label,
  showPercentage = true,
  height = 8,
  delay = 0,
}: ConfidenceBarProps) {
  const animatedWidth = React.useRef(new Animated.Value(0)).current;
  const animatedOpacity = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.timing(animatedWidth, {
          toValue: confidence,
          duration: 800,
          useNativeDriver: false,
        }),
        Animated.timing(animatedOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, [confidence, delay]);

  // Interpolate color: red (low) → amber (mid) → green (high)
  const barColor = animatedWidth.interpolate({
    inputRange: [0, 0.3, 0.6, 1],
    outputRange: [
      Colors.confidenceLow,
      Colors.confidenceLow,
      Colors.confidenceMid,
      Colors.confidenceHigh,
    ],
  });

  const widthPercent = animatedWidth.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const percentage = Math.round(confidence * 100);

  return (
    <Animated.View style={[styles.container, { opacity: animatedOpacity }]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={styles.row}>
        <View style={[styles.track, { height }]}>
          <Animated.View
            style={[
              styles.fill,
              {
                width: widthPercent,
                backgroundColor: barColor,
                height,
              },
            ]}
          />
          {/* Glow effect */}
          <Animated.View
            style={[
              styles.glow,
              {
                width: widthPercent,
                backgroundColor: barColor,
                height: height + 4,
              },
            ]}
          />
        </View>
        {showPercentage && (
          <Text
            style={[
              styles.percentage,
              percentage >= 60
                ? styles.percentageHigh
                : percentage >= 30
                ? styles.percentageMid
                : styles.percentageLow,
            ]}
          >
            {percentage}%
          </Text>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  label: {
    fontFamily: Typography.fontFamily.medium,
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  track: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.06)',
    borderRadius: BorderRadius.pill,
    overflow: 'hidden',
    position: 'relative',
  },
  fill: {
    borderRadius: BorderRadius.pill,
    position: 'absolute',
    left: 0,
    top: 0,
  },
  glow: {
    borderRadius: BorderRadius.pill,
    position: 'absolute',
    left: 0,
    top: -2,
    opacity: 0.25,
  },
  percentage: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.sm,
    minWidth: 42,
    textAlign: 'right',
  },
  percentageHigh: {
    color: Colors.confidenceHigh,
  },
  percentageMid: {
    color: Colors.confidenceMid,
  },
  percentageLow: {
    color: Colors.confidenceLow,
  },
});
