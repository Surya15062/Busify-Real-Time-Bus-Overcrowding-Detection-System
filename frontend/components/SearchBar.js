import { useTheme } from '../context/ThemeContext';
import React, { useRef, useState } from 'react';
import { View, TextInput, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { radius, shadows } from '../styles/theme';

export default function SearchBar({ value, onChangeText, placeholder = 'Search bus number...' }) {
  const { currentTheme: colors } = useTheme();
  const styles = getStyles(colors);
    const [focused, setFocused] = useState(false);
    const scale = useRef(new Animated.Value(1)).current;
    const shadow = useRef(new Animated.Value(0)).current;

    const onFocus = () => {
        setFocused(true);
        Animated.parallel([
            Animated.spring(scale, { toValue: 1.015, useNativeDriver: true, tension: 200 }),
            Animated.timing(shadow, { toValue: 1, duration: 200, useNativeDriver: false }),
        ]).start();
    };

    const onBlur = () => {
        setFocused(false);
        Animated.parallel([
            Animated.spring(scale, { toValue: 1, useNativeDriver: true, tension: 200 }),
            Animated.timing(shadow, { toValue: 0, duration: 200, useNativeDriver: false }),
        ]).start();
    };

    const borderColor = shadow.interpolate({
        inputRange: [0, 1],
        outputRange: [colors.border, colors.primary],
    });

    return (
        <Animated.View style={[
            styles.container,
            { transform: [{ scale }], borderColor },
        ]}>
            <Ionicons
                name="search-outline"
                size={18}
                color={focused ? colors.primary : colors.textMuted}
            />
            <TextInput
                style={styles.input}
                placeholder={placeholder}
                placeholderTextColor={colors.textMuted}
                value={value}
                onChangeText={onChangeText}
                onFocus={onFocus}
                onBlur={onBlur}
                returnKeyType="search"
            />
            {value?.length > 0 && (
                <TouchableOpacity onPress={() => onChangeText('')} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                    <Ionicons name="close-circle" size={18} color={colors.textMuted} />
                </TouchableOpacity>
            )}
        </Animated.View>
    );
}

const getStyles = (colors) => StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surface,
        marginHorizontal: 16,
        marginBottom: 8,
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderRadius: radius.md,
        borderWidth: 1.5,
        gap: 10,
        ...shadows.card,
    },
    input: {
        flex: 1,
        fontSize: 14,
        color: colors.textPrimary,
    },
});
