import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Crowd level → color + icon + label
const CROWD_CONFIG = {
    low: { color: '#10B981', bg: '#ECFDF5', bar: '30%', icon: 'people-outline', label: 'Low' },
    moderate: { color: '#F59E0B', bg: '#FFFBEB', bar: '65%', icon: 'people', label: 'Moderate' },
    high: { color: '#EF4444', bg: '#FEF2F2', bar: '100%', icon: 'people', label: 'High' },
    overcrowded: { color: '#7C3AED', bg: '#F5F3FF', bar: '100%', icon: 'warning', label: 'Overcrowded' },
};

const getCrowd = (level) =>
    CROWD_CONFIG[level?.toLowerCase()] || CROWD_CONFIG['low'];

export default function BusCard({ busNumber, routeName, passengers, crowdStatus, onPress }) {
    const crowd = getCrowd(crowdStatus);

    return (
        <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
            {/* ── Header Row ── */}
            <View style={styles.header}>
                {/* Bus icon + number */}
                <View style={styles.busInfo}>
                    <View style={styles.iconCircle}>
                        <Ionicons name="bus" size={22} color="#6366F1" />
                    </View>
                    <View>
                        <Text style={styles.busNumber}>Bus {busNumber}</Text>
                        <Text style={styles.routeName} numberOfLines={1}>
                            {routeName || 'Chennai MTC'}
                        </Text>
                    </View>
                </View>

                {/* Passenger badge */}
                <View style={styles.passengerBadge}>
                    <Ionicons name="people" size={13} color="#6B7280" />
                    <Text style={styles.passengerCount}>{passengers ?? 0}</Text>
                </View>
            </View>

            {/* ── Crowd Progress Bar ── */}
            <View style={styles.progressSection}>
                <View style={styles.progressLabelRow}>
                    <Text style={styles.progressLabel}>Crowd Level</Text>
                    <View style={[styles.crowdBadge, { backgroundColor: crowd.bg }]}>
                        <Ionicons name={crowd.icon} size={12} color={crowd.color} />
                        <Text style={[styles.crowdText, { color: crowd.color }]}>
                            {crowd.label}
                        </Text>
                    </View>
                </View>
                <View style={styles.progressBarBg}>
                    <View style={[styles.progressBarFill, {
                        width: crowd.bar,
                        backgroundColor: crowd.color,
                    }]} />
                </View>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 18,
        padding: 16,
        marginBottom: 14,
        marginHorizontal: 20,
        shadowColor: '#6366F1',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.07,
        shadowRadius: 12,
        elevation: 4,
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
        width: 46,
        height: 46,
        borderRadius: 23,
        backgroundColor: '#EEF2FF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    busNumber: {
        fontSize: 17,
        fontWeight: '800',
        color: '#1F2937',
        letterSpacing: 0.3,
    },
    routeName: {
        fontSize: 12,
        color: '#6B7280',
        marginTop: 2,
        maxWidth: 180,
    },
    passengerBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        backgroundColor: '#F3F4F6',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 12,
    },
    passengerCount: {
        fontSize: 14,
        fontWeight: '700',
        color: '#374151',
    },
    progressSection: {
        gap: 8,
    },
    progressLabelRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    progressLabel: {
        fontSize: 12,
        color: '#9CA3AF',
        fontWeight: '500',
    },
    crowdBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 8,
    },
    crowdText: {
        fontSize: 11,
        fontWeight: '700',
    },
    progressBarBg: {
        height: 8,
        backgroundColor: '#F3F4F6',
        borderRadius: 4,
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        borderRadius: 4,
    },
});
