import { useTheme } from '../context/ThemeContext';
import React, { useRef } from 'react';
import { TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { shadows } from '../styles/theme';

export default function FloatingMapButton({ onPress }) {
  const { currentTheme: colors } = useTheme();
  const styles = getStyles(colors);
    const scale = useRef(new Animated.Value(1)).current;

    const onPressIn = () => Animated.spring(scale, { toValue: 0.9, useNativeDriver: true, tension: 200 }).start();
    const onPressOut = () => Animated.spring(scale, { toValue: 1, useNativeDriver: true, tension: 200 }).start();

    return (
        <Animated.View style={[styles.wrapper, { transform: [{ scale }] }]}>
            <TouchableOpacity
                style={styles.button}
                onPress={onPress}
                onPressIn={onPressIn}
                onPressOut={onPressOut}
                activeOpacity={1}
            >
                <Ionicons name="map" size={24} color={colors.textInverted} />
            </TouchableOpacity>
        </Animated.View>
    );
}

const getStyles = (colors) => StyleSheet.create({
    wrapper: {
        position: 'absolute',
        bottom: 100,
        right: 20,
        ...shadows.fab,
    },
    button: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
