import { useTheme } from '../context/ThemeContext';
import React, { useState } from 'react';
import {
    View, Text, TextInput, StyleSheet,
    TouchableOpacity, KeyboardAvoidingView, Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { radius, shadows } from '../styles/theme';

export default function LoginScreen({ navigation }) {
  const { currentTheme: colors } = useTheme();
  const styles = getStyles(colors);
    const [name, setName] = useState('');
    const [age, setAge] = useState('');

    const handleLogin = () => {
        if (!name.trim() || !age.trim()) {
            alert('Please enter your name and age to continue.');
            return;
        }

        navigation.replace('Home');
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1, justifyContent: 'center' }}
            >
                <View style={styles.content}>
                    <View style={styles.logoContainer}>
                        <LinearGradient colors={colors.primaryGrad} style={styles.logoBg} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                            <Ionicons name="bus" size={54} color={colors.primary} />
                        </LinearGradient>
                        <Text style={styles.appTitle}>Busify</Text>
                        <Text style={styles.appSubtitle}>Smart Travel, Less Crowd</Text>
                    </View>

                    <View style={styles.formCard}>
                        <Text style={styles.formTitle}>Welcome aboard</Text>

                        <View style={styles.inputWrapper}>
                            <Ionicons name="person-outline" size={20} color={colors.textSecondary} style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="Full Name"
                                placeholderTextColor={colors.textMuted}
                                value={name}
                                onChangeText={setName}
                                autoCapitalize="words"
                            />
                        </View>

                        <View style={styles.inputWrapper}>
                            <Ionicons name="calendar-outline" size={20} color={colors.textSecondary} style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder="Age"
                                placeholderTextColor={colors.textMuted}
                                value={age}
                                onChangeText={setAge}
                                keyboardType="numeric"
                                maxLength={3}
                            />
                        </View>

                        <TouchableOpacity style={styles.loginBtn} onPress={handleLogin}>
                            <Text style={styles.loginBtnText}>Continue to Busify</Text>
                            <Ionicons name="arrow-forward" size={20} color={colors.textInverted} />
                        </TouchableOpacity>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const getStyles = (colors) => StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { padding: 24 },

    // Refined Spacing for Onboarding
    logoContainer: {
        alignItems: 'center',
        marginTop: 40,
        marginBottom: 30, // Tagline -> Card container spacing (30px total margin bottom) 
    },
    logoBg: {
        width: 100, height: 100, borderRadius: 50,
        justifyContent: 'center', alignItems: 'center',
        borderWidth: 1, borderColor: colors.border,
        ...shadows.card,
    },
    appTitle: {
        fontSize: 36, fontWeight: '900', color: colors.textPrimary,
        letterSpacing: -0.5,
        marginTop: 16, // Logo -> Title spacing
    },
    appSubtitle: {
        fontSize: 14, color: colors.primary, fontWeight: '600',
        textTransform: 'uppercase', letterSpacing: 1,
        marginTop: 6, // Title -> Tagline spacing
    },

    formCard: {
        backgroundColor: colors.card,
        borderRadius: radius.lg,
        padding: 20, // Card padding
        borderWidth: 1, borderColor: colors.border,
        ...shadows.card
    },
    formTitle: { fontSize: 20, fontWeight: '700', color: colors.textPrimary, marginBottom: 20 },
    inputWrapper: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: colors.surface, borderRadius: radius.md,
        borderWidth: 1, borderColor: colors.border,
        marginBottom: 14, // Input spacing
        paddingHorizontal: 16
    },
    inputIcon: { marginRight: 12 },
    input: { flex: 1, height: 56, fontSize: 16, color: colors.textPrimary },

    loginBtn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        backgroundColor: colors.primary, borderRadius: radius.md,
        height: 56, // Button height 
        marginTop: 12, // Button spacing
        gap: 10
    },
    loginBtnText: { color: colors.textInverted, fontSize: 16, fontWeight: '700' },
});
