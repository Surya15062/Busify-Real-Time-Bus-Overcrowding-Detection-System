import { useTheme } from '../context/ThemeContext';
import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { radius, shadows } from '../styles/theme';

export default function StatsCard({ value, label, color, delay = 0 }) {
  const { currentTheme: colors } = useTheme();
  const styles = getStyles(colors);
  const cardColor = color || colors.primary;
    const translateY = useRef(new Animated.Value(20)).current;
    const opacity = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(opacity, { toValue: 1, duration: 400, delay, useNativeDriver: true }),
            Animated.spring(translateY, { toValue: 0, delay, tension: 60, friction: 9, useNativeDriver: true }),
        ]).start();
    }, [value]);

    return (
        <Animated.View style={[styles.card, { opacity, transform: [{ translateY }] }]}>
            <Text style={[styles.value, { color: cardColor }]}>
                {value}
            </Text>
            <Text style={styles.label}>{label}</Text>
        </Animated.View>
    );
}

const getStyles = (colors) => StyleSheet.create({
    card: {
        flex: 1,
        height: 70, // explicitly set height as requested
        backgroundColor: colors.card,
        borderRadius: 18, // explicitly set border radius 
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: colors.border,
        ...shadows.card,
    },
    value: {
        fontSize: 26,
        fontWeight: '800',
        letterSpacing: -0.5,
    },
    label: {
        fontSize: 10,
        color: colors.textSecondary,
        marginTop: 3,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.4,
    },
});
