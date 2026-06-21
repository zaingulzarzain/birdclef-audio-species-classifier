/**
 * BirdCLEF App — Loading Overlay Component
 * Full-screen overlay with animated processing stages
 */

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import { Colors, BorderRadius, Typography, Spacing } from '../constants/theme';
import { ProcessingStages } from '../constants/modelConfig';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface LoadingOverlayProps {
  visible: boolean;
  stage: string;
  progress: number; // 0 to 1
}

export function LoadingOverlay({
  visible,
  stage,
  progress,
}: LoadingOverlayProps) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();

      // Pulse animation for the icon
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.15,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 400,
      useNativeDriver: false,
    }).start();
  }, [progress]);

  if (!visible) return null;

  const currentStage = ProcessingStages.find(s => s.key === stage);
  const stageIcon = currentStage?.icon || '⏳';
  const stageLabel = currentStage?.label || 'Processing...';

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
      <View style={styles.content}>
        {/* Animated icon */}
        <Animated.Text
          style={[
            styles.icon,
            { transform: [{ scale: pulseAnim }] },
          ]}
        >
          {stageIcon}
        </Animated.Text>

        {/* Stage label */}
        <Text style={styles.label}>{stageLabel}</Text>

        {/* Progress bar */}
        <View style={styles.progressTrack}>
          <Animated.View
            style={[
              styles.progressFill,
              { width: progressWidth },
            ]}
          />
        </View>

        {/* Percentage */}
        <Text style={styles.percentage}>
          {Math.round(progress * 100)}%
        </Text>

        {/* Stage indicators */}
        <View style={styles.stages}>
          {ProcessingStages.map((s, i) => {
            const stageIndex = ProcessingStages.findIndex(
              ps => ps.key === stage
            );
            const isComplete = i < stageIndex;
            const isCurrent = s.key === stage;

            return (
              <View
                key={s.key}
                style={[
                  styles.stageDot,
                  isComplete && styles.stageDotComplete,
                  isCurrent && styles.stageDotCurrent,
                ]}
              />
            );
          })}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.90)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  content: {
    alignItems: 'center',
    padding: Spacing.xxl,
    width: SCREEN_WIDTH * 0.8,
  },
  icon: {
    fontSize: 64,
    marginBottom: Spacing.lg,
  },
  label: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.lg,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.xl,
  },
  progressTrack: {
    width: '100%',
    height: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.08)',
    borderRadius: BorderRadius.pill,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.accent,
    borderRadius: BorderRadius.pill,
  },
  percentage: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.md,
    color: Colors.textSecondary,
    marginBottom: Spacing.xl,
  },
  stages: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  stageDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.15)',
  },
  stageDotComplete: {
    backgroundColor: Colors.success,
  },
  stageDotCurrent: {
    backgroundColor: Colors.accent,
    width: 20,
    borderRadius: 4,
  },
});
