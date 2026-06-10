import { useTheme } from '../context/ThemeContext';
import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import CrowdIndicator from '../components/CrowdIndicator';
import { shadows, getCrowdConfig } from '../styles/theme';

const ROUTE_MAP = {
  '70V': 'CMBT (Koyambedu) -> KCBT (Kilambakkam)',
  '570': 'CMBT (Koyambedu) -> Siruseri IT Park',
  '104C': 'KCBT (Kilambakkam) -> CMBT (Koyambedu)',
  '21G': 'Tambaram -> Broadway',
};

export default function BusDetailsScreen({ route, navigation }) {
  const { currentTheme: colors } = useTheme();
  const styles = getStyles(colors);
  const { bus } = route.params;

  const slideIn = useRef(new Animated.Value(40)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(slideIn, { toValue: 0, tension: 60, friction: 9, useNativeDriver: true }),
    ]).start();
  }, [slideIn, opacity]);

  const formatTime = (iso) => {
    try { return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); } catch { return '—'; }
  };

  const crowd = getCrowdConfig(bus.crowdLevel, colors);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header Pattern */}
      <View style={styles.headerContainer}>
        {navigation.canGoBack() && (
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
          </TouchableOpacity>
        )}
        <Text style={styles.headerTitle}>Full Details</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Animated.View style={{ opacity, transform: [{ translateY: slideIn }] }}>

          {/* Bus Info Section */}
          <View style={styles.busSection}>
            <View style={styles.busIconCircle}>
              <Ionicons name="bus" size={36} color={colors.textInverted} />
            </View>
            <Text style={styles.busTitle}>Bus {bus.busNo}</Text>
            <Text style={styles.busRoute}>{ROUTE_MAP[bus.busNo] || 'Chennai MTC Route'}</Text>
          </View>

          {/* Crowd Status Section */}
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionLabel}>Crowd Status</Text>
            <View style={styles.card}>
              <View style={styles.crowdRow}>
                <View>
                  <Text style={styles.cardTextSecondary}>Passengers</Text>
                  <Text style={styles.cardTextPrimary}>{bus.headCount ?? 0}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.cardTextSecondary}>Crowd Level</Text>
                  <Text style={[styles.cardTextPrimary, { color: crowd.color }]}>{crowd.label}</Text>
                </View>
              </View>
              <View style={{ marginTop: 16 }}>
                <CrowdIndicator level={bus.crowdLevel} passengers={bus.headCount} hideLabels={true} />
              </View>
            </View>
          </View>

          {/* Details Grid Section */}
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionLabel}>Details</Text>
            <View style={styles.grid}>
              {[
                { label: 'Passengers', value: bus.headCount ?? 0, icon: 'people' },
                { label: 'Location', value: `${bus.latitude?.toFixed(4)}\n${bus.longitude?.toFixed(4)}`, icon: 'location' },
                { label: 'Last Updated', value: formatTime(bus.updatedAt), icon: 'time' },
                { label: 'Status', value: bus.status === 'active' ? 'Active' : 'Offline', icon: 'information-circle' },
              ].map(({ label, value, icon }, idx) => (
                <View key={idx} style={styles.gridCard}>
                  <Ionicons name={icon} size={22} color={colors.primary} style={{ marginBottom: 8 }} />
                  <Text style={styles.gridLabel}>{label}</Text>
                  <Text style={styles.gridValue}>{value}</Text>
                </View>
              ))}
            </View>
          </View>

        </Animated.View>
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const getStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  headerContainer: {
    paddingTop: 16,
    paddingBottom: 10,
    paddingHorizontal: 20,
    backgroundColor: colors.background,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
    marginRight: 16,
  },
  headerTitle: { fontSize: 18, fontWeight: '600', color: colors.textPrimary },

  scroll: { paddingHorizontal: 20 },

  busSection: {
    marginTop: 20,
    alignItems: 'center',
    marginBottom: 20,
  },
  busIconCircle: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center',
    marginBottom: 12, ...shadows.card
  },
  busTitle: { fontSize: 28, fontWeight: '800', color: colors.textPrimary },
  busRoute: { fontSize: 13, color: colors.textSecondary, textAlign: 'center', marginTop: 4 },

  sectionContainer: { marginBottom: 20 },
  sectionLabel: {
    fontSize: 12, fontWeight: '700', color: colors.textSecondary,
    textTransform: 'uppercase', letterSpacing: 0.8,
    marginBottom: 12, marginLeft: 4
  },

  card: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 16,
    ...shadows.card
  },
  crowdRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTextSecondary: { fontSize: 12, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  cardTextPrimary: { fontSize: 20, fontWeight: '700', color: colors.textPrimary },

  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  gridCard: {
    width: '48%',
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    ...shadows.card
  },
  gridLabel: { fontSize: 11, color: colors.textSecondary, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.3, marginBottom: 4 },
  gridValue: { fontSize: 15, fontWeight: '700', color: colors.textPrimary },
});