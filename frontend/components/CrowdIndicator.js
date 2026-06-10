import { useTheme } from '../context/ThemeContext';
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { radius, getCrowdConfig } from '../styles/theme';

export default function CrowdIndicator({ level, passengers, maxCapacity = 60 }) {
  const { currentTheme: colors } = useTheme();
  const styles = getStyles(colors);
    const crowd = getCrowdConfig(level, colors);
    const barAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(0.8)).current;
    const opacityAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const fillRatio = passengers > 0 ? Math.min(passengers / maxCapacity, 1) : (parseFloat(crowd.bar) / 100);
        Animated.parallel([
            Animated.timing(barAnim, {
                toValue: fillRatio,
                duration: 1000,
                useNativeDriver: false,
            }),
            Animated.spring(scaleAnim, {
                toValue: 1,
                tension: 60,
                friction: 8,
                useNativeDriver: true,
            }),
            Animated.timing(opacityAnim, {
                toValue: 1,
                duration: 400,
                useNativeDriver: true,
            }),
        ]).start();
    }, [level, passengers]);

    const barWidth = barAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0%', '100%'],
    });

    return (
        <Animated.View style={[styles.container, { opacity: opacityAnim, transform: [{ scale: scaleAnim }] }]}>
            {/* Icon + label row */}
            <View style={styles.row}>
                <View style={[styles.iconBg, { backgroundColor: crowd.bg }]}>
                    <Ionicons name={crowd.icon} size={18} color={crowd.color} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.title}>Crowd Status</Text>
                    <Text style={[styles.levelText, { color: crowd.color }]}>{crowd.label}</Text>
                </View>
                <Text style={[styles.percentage, { color: crowd.color }]}>
                    {passengers ?? 0} <Text style={styles.unit}>pax</Text>
                </Text>
            </View>

            {/* Progress bar */}
            <View style={styles.barBg}>
                <Animated.View style={[styles.barFill, { width: barWidth, backgroundColor: crowd.color }]} />
            </View>

            {/* Capacity labels */}
            <View style={styles.capacityRow}>
                <Text style={styles.capLabel}>0</Text>
                <Text style={styles.capLabel}>Capacity: {maxCapacity}</Text>
            </View>
        </Animated.View>
    );
}

const getStyles = (colors) => StyleSheet.create({
    container: {
        backgroundColor: colors.card,
        borderRadius: radius.lg,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: colors.border,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 14,
    },
    iconBg: {
        width: 40,
        height: 40,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.border,
    },
    title: {
        fontSize: 12,
        color: colors.textSecondary,
        fontWeight: '500',
    },
    levelText: {
        fontSize: 16,
        fontWeight: '800',
        marginTop: 2,
    },
    percentage: {
        fontSize: 22,
        fontWeight: '800',
    },
    unit: {
        fontSize: 13,
        fontWeight: '500',
        color: colors.textSecondary,
    },
    barBg: {
        height: 10,
        backgroundColor: colors.surface,
        borderRadius: 5,
        overflow: 'hidden',
        marginBottom: 6,
    },
    barFill: {
        height: '100%',
        borderRadius: 5,
    },
    capacityRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    capLabel: {
        fontSize: 11,
        color: colors.textSecondary,
    },
});
