/**
 * BirdCLEF App — Species Card Component
 * Glassmorphism card displaying a detected bird species with confidence
 */

import React from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import {
  Colors,
  BorderRadius,
  Typography,
  Spacing,
  Shadows,
} from '../constants/theme';
import { ConfidenceBar } from './ConfidenceBar';
import { SpeciesResult } from '../services/speciesData';

interface SpeciesCardProps {
  species: SpeciesResult;
  rank: number; // 1-based rank
  isTopResult?: boolean;
  delay?: number;
}

// Bird emoji mapping by species group
function getBirdEmoji(code: string): string {
  if (code.includes('owl')) return '🦉';
  if (code.includes('eag') || code.includes('kit') || code.includes('hob')) return '🦅';
  if (code.includes('par') || code.includes('bul') || code.includes('fly')) return '🐦';
  if (code.includes('dov') || code.includes('pig')) return '🕊️';
  if (code.includes('her') || code.includes('egr') || code.includes('sto')) return '🦩';
  if (code.includes('duc') || code.includes('coo')) return '🦆';
  if (code.includes('cro') || code.includes('dro')) return '🐦‍⬛';
  if (code.includes('sun') || code.includes('ori')) return '🐤';
  if (code.includes('pea')) return '🦚';
  if (code.includes('kin')) return '🐦';
  if (code.includes('swa') || code.includes('swi')) return '🐦';
  return '🐦';
}

export function SpeciesCard({
  species,
  rank,
  isTopResult = false,
  delay = 0,
}: SpeciesCardProps) {
  const fadeIn = React.useRef(new Animated.Value(0)).current;
  const slideUp = React.useRef(new Animated.Value(20)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeIn, {
        toValue: 1,
        duration: 500,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(slideUp, {
        toValue: 0,
        duration: 500,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, [delay]);

  const emoji = getBirdEmoji(species.code);
  const percentage = Math.round(species.confidence * 100);

  return (
    <Animated.View
      style={[
        styles.card,
        isTopResult && styles.cardTop,
        {
          opacity: fadeIn,
          transform: [{ translateY: slideUp }],
        },
      ]}
    >
      {isTopResult && (
        <View style={styles.bestBadge}>
          <Text style={styles.bestBadgeText}>✨ Best Match</Text>
        </View>
      )}

      <View style={styles.header}>
        <View style={styles.rankContainer}>
          <Text style={styles.emoji}>{emoji}</Text>
          <Text style={[styles.rank, isTopResult && styles.rankTop]}>
            #{rank}
          </Text>
        </View>

        <View style={styles.info}>
          <Text
            style={[styles.name, isTopResult && styles.nameTop]}
            numberOfLines={1}
          >
            {species.name}
          </Text>
          <Text style={styles.code}>{species.code}</Text>
        </View>

        <View style={styles.confidenceLabel}>
          <Text
            style={[
              styles.confidenceValue,
              percentage >= 60
                ? styles.confHigh
                : percentage >= 30
                ? styles.confMid
                : styles.confLow,
            ]}
          >
            {percentage}%
          </Text>
        </View>
      </View>

      <ConfidenceBar
        confidence={species.confidence}
        showPercentage={false}
        height={6}
        delay={delay + 200}
      />

      {species.isAboveThreshold && (
        <View style={styles.detectedBadge}>
          <Text style={styles.detectedText}>✓ Detected</Text>
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.glassBg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadows.card,
  },
  cardTop: {
    borderColor: Colors.accent,
    borderWidth: 1.5,
    backgroundColor: 'rgba(59, 130, 246, 0.08)',
  },
  bestBadge: {
    position: 'absolute',
    top: -10,
    right: Spacing.md,
    backgroundColor: Colors.accent,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.pill,
  },
  bestBadgeText: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.xs,
    color: Colors.textOnAccent,
    letterSpacing: 0.5,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  rankContainer: {
    alignItems: 'center',
    marginRight: Spacing.md,
    width: 44,
  },
  emoji: {
    fontSize: 28,
    marginBottom: 2,
  },
  rank: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.xs,
    color: Colors.textMuted,
  },
  rankTop: {
    color: Colors.accent,
  },
  info: {
    flex: 1,
  },
  name: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.lg,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  nameTop: {
    color: Colors.accentLight,
  },
  code: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.xs,
    color: Colors.textMuted,
    letterSpacing: 0.5,
  },
  confidenceLabel: {
    marginLeft: Spacing.sm,
    alignItems: 'flex-end',
  },
  confidenceValue: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.xl,
  },
  confHigh: {
    color: Colors.confidenceHigh,
  },
  confMid: {
    color: Colors.confidenceMid,
  },
  confLow: {
    color: Colors.confidenceLow,
  },
  detectedBadge: {
    marginTop: Spacing.sm,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: BorderRadius.pill,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  detectedText: {
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.fontSize.xs,
    color: Colors.success,
    letterSpacing: 0.5,
  },
});
