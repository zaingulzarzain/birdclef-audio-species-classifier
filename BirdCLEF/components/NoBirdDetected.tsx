/**
 * BirdCLEF App — No Bird Detected Component
 * Beautiful empty state when no bird sounds are found
 */

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity } from 'react-native';
import {
  Colors,
  BorderRadius,
  Typography,
  Spacing,
} from '../constants/theme';

interface NoBirdDetectedProps {
  onRetry: () => void;
  onPickNew: () => void;
  maxConfidence?: number;
}

export function NoBirdDetected({
  onRetry,
  onPickNew,
  maxConfidence = 0,
}: NoBirdDetectedProps) {
  const fadeIn = useRef(new Animated.Value(0)).current;
  const scaleIn = useRef(new Animated.Value(0.8)).current;
  const bounceEmoji = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeIn, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(scaleIn, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    // Gentle bounce for the emoji
    Animated.loop(
      Animated.sequence([
        Animated.timing(bounceEmoji, {
          toValue: -10,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(bounceEmoji, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeIn,
          transform: [{ scale: scaleIn }],
        },
      ]}
    >
      <Animated.Text
        style={[
          styles.emoji,
          { transform: [{ translateY: bounceEmoji }] },
        ]}
      >
        🔇
      </Animated.Text>

      <Text style={styles.title}>No Bird Sound Detected</Text>

      <Text style={styles.description}>
        The audio doesn't contain recognizable bird calls.
        {maxConfidence > 0 && (
          `\nHighest confidence was only ${Math.round(maxConfidence * 100)}%.`
        )}
      </Text>

      <View style={styles.suggestions}>
        <Text style={styles.suggestionsTitle}>Try these tips:</Text>
        <Text style={styles.tip}>🎙️ Record in a quiet outdoor environment</Text>
        <Text style={styles.tip}>🌅 Dawn and dusk have the most bird activity</Text>
        <Text style={styles.tip}>📏 Stay within 20 meters of the bird</Text>
        <Text style={styles.tip}>⏱️ Record at least 5 seconds of audio</Text>
      </View>

      <TouchableOpacity
        style={styles.retryButton}
        onPress={onRetry}
        activeOpacity={0.8}
      >
        <Text style={styles.retryText}>🔄 Try Again</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.pickNewButton}
        onPress={onPickNew}
        activeOpacity={0.8}
      >
        <Text style={styles.pickNewText}>📂 Pick Different File</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: Spacing.xl,
    paddingTop: Spacing.xxl,
  },
  emoji: {
    fontSize: 72,
    marginBottom: Spacing.lg,
  },
  title: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.xxl,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  description: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: Spacing.xl,
    paddingHorizontal: Spacing.lg,
  },
  suggestions: {
    backgroundColor: Colors.glassBg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    padding: Spacing.lg,
    width: '100%',
    marginBottom: Spacing.xl,
  },
  suggestionsTitle: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.md,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  tip: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
    lineHeight: 20,
  },
  retryButton: {
    backgroundColor: Colors.accent,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xxl,
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing.md,
    width: '100%',
    alignItems: 'center',
  },
  retryText: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.lg,
    color: Colors.textOnAccent,
  },
  pickNewButton: {
    backgroundColor: 'transparent',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xxl,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    width: '100%',
    alignItems: 'center',
  },
  pickNewText: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.md,
    color: Colors.textSecondary,
  },
});
