/**
 * BirdCLEF App — File Picker Button
 * Styled button for selecting audio files
 */

import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  View,
  ActivityIndicator,
} from 'react-native';
import {
  Colors,
  BorderRadius,
  Typography,
  Spacing,
  Shadows,
} from '../constants/theme';

interface FilePickerButtonProps {
  onPress: () => void;
  title?: string;
  subtitle?: string;
  icon?: string;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  loading?: boolean;
}

export function FilePickerButton({
  onPress,
  title = 'Pick Audio File',
  subtitle = '.ogg, .wav, .mp3',
  icon = '🎵',
  variant = 'primary',
  disabled = false,
  loading = false,
}: FilePickerButtonProps) {
  const isPrimary = variant === 'primary';

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      style={[
        styles.button,
        isPrimary ? styles.buttonPrimary : styles.buttonSecondary,
        disabled && styles.buttonDisabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={isPrimary ? Colors.textOnAccent : Colors.textPrimary}
        />
      ) : (
        <Text style={styles.icon}>{icon}</Text>
      )}

      <View style={styles.textContainer}>
        <Text
          style={[
            styles.title,
            isPrimary ? styles.titlePrimary : styles.titleSecondary,
          ]}
        >
          {title}
        </Text>
        {subtitle && (
          <Text
            style={[
              styles.subtitle,
              isPrimary ? styles.subtitlePrimary : styles.subtitleSecondary,
            ]}
          >
            {subtitle}
          </Text>
        )}
      </View>

      <Text
        style={[
          styles.arrow,
          isPrimary ? styles.arrowPrimary : styles.arrowSecondary,
        ]}
      >
        →
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing.md,
    borderWidth: 1,
  },
  buttonPrimary: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accentDark,
    ...Shadows.button,
  },
  buttonSecondary: {
    backgroundColor: Colors.glassBg,
    borderColor: Colors.glassBorder,
    ...Shadows.subtle,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  icon: {
    fontSize: 32,
    marginRight: Spacing.md,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.fontSize.lg,
    marginBottom: 2,
  },
  titlePrimary: {
    color: Colors.textOnAccent,
  },
  titleSecondary: {
    color: Colors.textPrimary,
  },
  subtitle: {
    fontFamily: Typography.fontFamily.regular,
    fontSize: Typography.fontSize.sm,
  },
  subtitlePrimary: {
    color: 'rgba(15, 23, 42, 0.8)',
  },
  subtitleSecondary: {
    color: Colors.textMuted,
  },
  arrow: {
    fontSize: 24,
    fontFamily: Typography.fontFamily.bold,
  },
  arrowPrimary: {
    color: Colors.textOnAccent,
  },
  arrowSecondary: {
    color: Colors.textSecondary,
  },
});
