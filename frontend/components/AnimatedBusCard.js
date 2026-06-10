import { useTheme } from '../context/ThemeContext';
import React, { useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { radius, shadows, getCrowdConfig } from '../styles/theme';

export default function AnimatedBusCard({ busNumber, routeName, passengers, crowdStatus, onPress, index = 0 }) {
  const { currentTheme: colors } = useTheme();
  const styles = getStyles(colors);
    const crowd = getCrowdConfig(crowdStatus, colors);
    const scale = useRef(new Animated.Value(1)).current;
    const translateY = useRef(new Animated.Value(30)).current;
    const opacity = useRef(new Animated.Value(0)).current;
    const barWidth = useRef(new Animated.Value(0)).current;

    // Staggered entrance animation
    React.useEffect(() => {
        Animated.parallel([
            Animated.timing(opacity, {
                toValue: 1,
                duration: 400,
                delay: index * 100,
                useNativeDriver: true,
            }),
            Animated.spring(translateY, {
                toValue: 0,
                delay: index * 100,
                tension: 60,
                friction: 9,
                useNativeDriver: true,
            }),
        ]).start();

        // Animate progress bar width
        Animated.timing(barWidth, {
            toValue: 1,
            duration: 800,
            delay: index * 100 + 300,
            useNativeDriver: false,
        }).start();
    }, []);

    const onPressIn = () =>
        Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, tension: 200, friction: 10 }).start();

    const onPressOut = () =>
        Animated.spring(scale, { toValue: 1, useNativeDriver: true, tension: 200, friction: 10 }).start();

    return (
        <Animated.View style={[styles.wrapper, { opacity, transform: [{ translateY }, { scale }] }]}>
            <TouchableOpacity
                activeOpacity={1}
                onPress={onPress}
                onPressIn={onPressIn}
                onPressOut={onPressOut}
            >
                {/* Header Row */}
                <View style={styles.header}>
                    <View style={styles.busInfo}>
                        <View style={styles.iconCircle}>
                            <Ionicons name="bus" size={22} color={colors.primary} />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.busNumber}>Bus {busNumber}</Text>
                            <Text style={styles.routeName} numberOfLines={1}>{routeName || 'Chennai MTC Route'}</Text>
                        </View>
                    </View>
                    <View style={styles.passengerBadge}>
                        <Ionicons name="people" size={13} color={colors.textSecondary} />
                        <Text style={styles.passengerText}>{passengers ?? 0}</Text>
                    </View>
                </View>

                {/* Crowd Bar */}
                <View style={styles.crowdRow}>
                    <Text style={styles.crowdLabel}>Crowd Level</Text>
                    <View style={[styles.crowdBadge, { backgroundColor: crowd.bg }]}>
                        <Ionicons name={crowd.icon} size={11} color={crowd.color} />
                        <Text style={[styles.crowdText, { color: crowd.color }]}>{crowd.label}</Text>
                    </View>
                </View>

                <View style={styles.barBg}>
                    <Animated.View style={[
                        styles.barFill,
                        {
                            backgroundColor: crowd.color,
                            width: barWidth.interpolate({ inputRange: [0, 1], outputRange: ['0%', crowd.bar] }),
                        }
                    ]} />
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
}

const getStyles = (colors) => StyleSheet.create({
    wrapper: {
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
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 14,
    },
    busInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        flex: 1,
    },
    iconCircle: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.border,
    },
    busNumber: {
        fontSize: 17,
        fontWeight: '800',
        color: colors.textPrimary,
        letterSpacing: 0.2,
    },
    routeName: {
        fontSize: 12,
        color: colors.textSecondary,
        marginTop: 2,
        maxWidth: 190,
    },
    passengerBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        backgroundColor: colors.surface,
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: radius.full,
        borderWidth: 1,
        borderColor: colors.border,
    },
    passengerText: {
        fontSize: 14,
        fontWeight: '700',
        color: colors.textPrimary,
    },
    crowdRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    crowdLabel: {
        fontSize: 12,
        color: colors.textSecondary,
        fontWeight: '500',
    },
    crowdBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: colors.border,
    },
    crowdText: {
        fontSize: 11,
        fontWeight: '700',
    },
    barBg: {
        height: 7,
        backgroundColor: colors.surface,
        borderRadius: 4,
        overflow: 'hidden',
    },
    barFill: {
        height: '100%',
        borderRadius: 4,
    },
});
