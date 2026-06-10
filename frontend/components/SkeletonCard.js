import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { radius, shadows } from '../styles/theme';

export default function SkeletonCard() {
  const { currentTheme: colors } = useTheme();
  const styles = getStyles(colors);
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.7, duration: 800, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.3, duration: 800, useNativeDriver: true }),
      ])
    ).start();
  }, [opacity]);

  return (
    <Animated.View style={[styles.card, { opacity }]}>
      <View style={styles.header}>
        <View style={styles.iconCircle} />
        <View style={styles.textStack}>
          <View style={styles.titleLine} />
          <View style={styles.subtextLine} />
        </View>
        <View style={styles.badge} />
      </View>
      <View style={styles.footerRow}>
        <View style={styles.badgeLine} />
        <View style={styles.badgeLine} />
      </View>
      <View style={styles.bar} />
    </Animated.View>
  );
}

const getStyles = (colors) => StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 16,
    marginBottom: 14,
    marginHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surface,
    marginRight: 12,
  },
  textStack: {
    flex: 1,
    gap: 8,
  },
  titleLine: {
    width: '60%',
    height: 18,
    borderRadius: 4,
    backgroundColor: colors.surface,
  },
  subtextLine: {
    width: '80%',
    height: 12,
    borderRadius: 4,
    backgroundColor: colors.surface,
  },
  badge: {
    width: 40,
    height: 24,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  badgeLine: {
    width: '30%',
    height: 14,
    borderRadius: 4,
    backgroundColor: colors.surface,
  },
  bar: {
    width: '100%',
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.surface,
  },
});
