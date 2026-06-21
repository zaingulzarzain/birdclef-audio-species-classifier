/**
 * BirdCLEF App — Audio Waveform Visualizer
 * Animated bar-chart style waveform display
 */

import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { Colors, BorderRadius, Spacing } from '../constants/theme';

interface AudioWaveformProps {
  data: number[]; // Normalized amplitudes [0, 1]
  isAnimating?: boolean;
  height?: number;
  barWidth?: number;
  barGap?: number;
  color?: string;
  activeColor?: string;
}

export function AudioWaveform({
  data,
  isAnimating = false,
  height = 120,
  barWidth = 3,
  barGap = 2,
  color = Colors.waveformInactive,
  activeColor = Colors.waveformActive,
}: AudioWaveformProps) {
  // Create animated values for each bar
  const barAnims = useRef<Animated.Value[]>([]).current;

  // Initialize animated values if needed
  while (barAnims.length < data.length) {
    barAnims.push(new Animated.Value(0));
  }

  useEffect(() => {
    if (isAnimating) {
      // Animate bars with staggered entrance
      const animations = barAnims.map((anim, i) =>
        Animated.loop(
          Animated.sequence([
            Animated.timing(anim, {
              toValue: 1,
              duration: 400 + Math.random() * 400,
              delay: i * 15,
              useNativeDriver: true,
            }),
            Animated.timing(anim, {
              toValue: 0.3,
              duration: 400 + Math.random() * 400,
              useNativeDriver: true,
            }),
          ])
        )
      );
      Animated.stagger(10, animations).start();

      return () => {
        animations.forEach(a => a.stop());
      };
    } else {
      // Static: animate to actual values
      const animations = barAnims.map((anim, i) =>
        Animated.timing(anim, {
          toValue: data[i] || 0,
          duration: 600,
          delay: i * 8,
          useNativeDriver: true,
        })
      );
      Animated.stagger(5, animations).start();
    }
  }, [isAnimating, data]);

  return (
    <View style={[styles.container, { height }]}>
      {data.map((amplitude, index) => {
        const barHeight = Math.max(4, amplitude * height * 0.85);
        const animValue = barAnims[index];

        if (!animValue) return null;

        const scaleY = isAnimating
          ? animValue
          : animValue.interpolate({
              inputRange: [0, 1],
              outputRange: [0.05, 1],
            });

        return (
          <Animated.View
            key={index}
            style={[
              styles.bar,
              {
                width: barWidth,
                height: barHeight,
                marginHorizontal: barGap / 2,
                backgroundColor: isAnimating ? activeColor : color,
                transform: [{ scaleY }],
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    paddingVertical: Spacing.sm,
  },
  bar: {
    borderRadius: BorderRadius.sm,
  },
});
