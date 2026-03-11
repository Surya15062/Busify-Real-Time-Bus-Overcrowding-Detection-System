import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, StyleSheet, Modal, FlatList,
  TouchableOpacity, ActivityIndicator,
  RefreshControl, Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { io } from 'socket.io-client';

import { getAllBuses } from '../services/api';
import AnimatedBusCard from '../components/AnimatedBusCard';
import SearchBar from '../components/SearchBar';
import StatsCard from '../components/StatsCard';
import FloatingMapButton from '../components/FloatingMapButton';
import { colors, radius, shadows } from '../styles/theme';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000';

const ROUTE_MAP = {
  '70V': 'CMBT (Koyambedu) → KCBT (Kilambakkam)',
  '21G': 'Tambaram → Broadway',
  '21D': 'Tambaram → Parrys Corner',
  '570': 'CMBT → Siruseri IT Park',
  '17D': 'Guindy → Broadway',
  '23C': 'Velachery → Central',
  '47': 'Tambaram → T.Nagar',
  '51': 'Adyar → Broadway',
  '11': 'Thiruvanmiyur → Broadway',
  '29B': 'Sholinganallur → Central',
};

export default function HomeScreen({ navigation }) {
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBus, setSelectedBus] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  // Header animations
  const headerOpacity = useRef(new Animated.Value(0)).current;
  const headerTranslate = useRef(new Animated.Value(-20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(headerTranslate, { toValue: 0, tension: 60, friction: 9, useNativeDriver: true }),
    ]).start();
  }, []);

  const loadBuses = useCallback(async () => {
    try {
      setErrorMsg(null);
      const data = await getAllBuses();
      setBuses(data);
    } catch (err) {
      setErrorMsg('Unable to load bus data.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadBuses();

    // Polling every 10 seconds
    const interval = setInterval(() => {
      loadBuses();
    }, 10000);

    // Socket real-time updates
    const socket = io(API_BASE_URL);
    socket.on('bus-update', (updatedBus) => {
      setBuses(prev => {
        const idx = prev.findIndex(b => b.busNo === updatedBus.busNo);
        if (idx !== -1) { const next = [...prev]; next[idx] = updatedBus; return next; }
        return [updatedBus, ...prev];
      });
    });

    return () => {
      clearInterval(interval);
      socket.disconnect();
    };
  }, [loadBuses]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadBuses();
  }, [loadBuses]);

  const filtered = buses.filter(b =>
    b.busNo?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeCount = buses.filter(b => b.status !== 'offline').length;
  const highCount = buses.filter(b => b.crowdLevel?.toLowerCase() === 'high' || b.crowdLevel?.toLowerCase() === 'overcrowded').length;

  // Render FlatList Header
  const renderHeader = () => (
    <View>
      <LinearGradient colors={colors.primaryGrad} style={styles.header} start={{ x: 0, y: 0 }} end={{ x: 8, y: 8 }}>
        <Animated.View style={[{ opacity: headerOpacity, transform: [{ translateY: headerTranslate }] }]}>
          <View style={styles.headerTop}>
            <View>
              {/* Hardcoded exactly as requested */}
              <Text style={styles.greeting}>Hello Surya! 😎</Text>
            </View>
            <View style={styles.locationBadge}>
              <Ionicons name="location" size={13} color={colors.textInverted} />
              <Text style={styles.locationText}>Chennai</Text>
            </View>
          </View>
        </Animated.View>
      </LinearGradient>

      <View style={styles.statsRow}>
        <StatsCard value={buses.length} label="Total Buses" color={colors.primary} delay={0} />
        <StatsCard value={activeCount} label="Active Now" color={colors.success} delay={100} />
        <StatsCard value={highCount} label="High Crowd" color={colors.error} delay={200} />
      </View>

      <SearchBar value={searchQuery} onChangeText={setSearchQuery} />

      <View style={styles.sectionRow}>
        <Text style={styles.sectionTitle}>Live Bus Status</Text>
        <View style={styles.liveBadge}>
          <Animated.View style={styles.liveDot} />
          <Text style={styles.liveText}>LIVE</Text>
        </View>
      </View>

      {errorMsg ? (
        <View style={styles.errorBox}>
          <Ionicons name="warning-outline" size={32} color={colors.error} />
          <Text style={styles.errorText}>{errorMsg}</Text>
          <TouchableOpacity onPress={loadBuses} style={styles.retryBtn}>
            <Text style={styles.retryTxt}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );

  const renderFooter = () => (
    <View style={styles.footer}>
      <Text style={styles.footerMain}>Smart Travel, Less Crowd</Text>
      <Text style={styles.footerSub}>Crafted with love 💛</Text>
      <View style={{ height: 100 }} />
    </View>
  );

  const renderEmpty = () => {
    if (loading || errorMsg) return null;
    return (
      <View style={styles.centered}>
        <Ionicons name="bus-outline" size={52} color={colors.border} />
        <Text style={styles.emptyText}>
          {searchQuery ? `No buses matching "${searchQuery}"` : 'No active buses right now'}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>

      {loading ? (
        <View style={{ flex: 1, ...styles.centered }}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Fetching live buses...</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item._id || item.busNo}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={renderHeader}
          ListFooterComponent={renderFooter}
          ListEmptyComponent={renderEmpty}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} tintColor={colors.primary} />
          }
          renderItem={({ item, index }) => (
            <AnimatedBusCard
              index={index % 10} // Cap index to avoid massive delays continuously scrolling
              busNumber={item.busNo}
              routeName={ROUTE_MAP[item.busNo] || 'Chennai MTC Route'}
              passengers={item.headCount}
              crowdStatus={item.crowdLevel}
              onPress={() => { setSelectedBus(item); setModalVisible(true); }}
            />
          )}
        />
      )}

      {/* ══ Floating Map Button ══════════════════════════════ */}
      <FloatingMapButton onPress={() => navigation.navigate('Map')} />

      {/* ══ Bottom Navigation ════════════════════════════════ */}
      <View style={styles.bottomNav}>
        {[
          { icon: 'home', label: 'Home', screen: null, active: true },
          { icon: 'bus-outline', label: 'Buses', screen: 'Buses', active: false },
          { icon: 'map-outline', label: 'Map', screen: 'Map', active: false },
          { icon: 'person-outline', label: 'Profile', screen: 'Profile', active: false },
        ].map(({ icon, label, screen, active }) => (
          <TouchableOpacity key={label} style={styles.navItem} onPress={() => screen && navigation.navigate(screen)}>
            <Ionicons name={active ? icon.replace('-outline', '') : icon} size={24} color={active ? colors.primary : colors.textSecondary} />
            <Text style={[styles.navLabel, active && styles.navLabelActive]}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* ══ Bus Detail Modal ═════════════════════════════════ */}
      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <LinearGradient colors={colors.primaryGrad} style={styles.modalGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
              <Ionicons name="bus" size={34} color={colors.primary} />
              <Text style={styles.modalBusNo}>Bus {selectedBus?.busNo}</Text>
              <Text style={styles.modalRoute}>{ROUTE_MAP[selectedBus?.busNo] || 'Chennai MTC Route'}</Text>
            </LinearGradient>

            <View style={styles.modalStats}>
              {[
                { icon: 'people', color: colors.primary, value: selectedBus?.headCount ?? 0, label: 'Passengers' },
                { icon: 'speedometer-outline', color: colors.warning, value: selectedBus?.crowdLevel || 'Low', label: 'Crowd' },
                { icon: 'radio-button-on', color: colors.success, value: selectedBus?.status || 'Active', label: 'Status' },
              ].map(({ icon, color, value, label }) => (
                <View key={label} style={styles.modalStat}>
                  <Ionicons name={icon} size={20} color={color} />
                  <Text style={styles.modalStatValue}>{value}</Text>
                  <Text style={styles.modalStatLabel}>{label}</Text>
                </View>
              ))}
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.btnPrimary} onPress={() => { setModalVisible(false); navigation.navigate('Map', { bus: selectedBus }); }}>
                <Ionicons name="navigate" size={16} color={colors.textInverted} />
                <Text style={styles.btnPrimaryText}>Track on Map</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnOutline} onPress={() => { setModalVisible(false); navigation.navigate('BusDetails', { bus: selectedBus }); }}>
                <Text style={styles.btnOutlineText}>Full Details</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeBtn}>
              <Text style={styles.closeBtnText}>Dismiss</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingTop: 20,
    paddingBottom: 10,
    paddingHorizontal: 0,
    ...shadows.header
  },
  headerTop: {
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  greeting: { fontSize: 24, fontWeight: '700', color: '#FFFFFF' },
  locationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F5C518',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20
  },
  locationText: { color: '#000000', fontWeight: '700', fontSize: 13 },

  statsRow: {
    flexDirection: 'row', gap: 10,
    marginHorizontal: 16,
    marginTop: 14, // Greeting -> Stats gap: 14px
    marginBottom: 14 // Stats -> Search gap: 14px
  },
  sectionRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 12,
    marginTop: 10 // Search -> Section spacing 18px
  },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: colors.textPrimary },
  liveBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colors.lowBg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.full, borderWidth: 1, borderColor: colors.border },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.success },
  liveText: { fontSize: 11, fontWeight: '700', color: colors.success, letterSpacing: 0.8 },

  centered: { alignItems: 'center', paddingVertical: 60, gap: 14 },
  loadingText: { color: colors.textSecondary, fontSize: 14 },
  emptyText: { color: colors.textSecondary, fontSize: 14, textAlign: 'center', paddingHorizontal: 40 },

  errorBox: { alignItems: 'center', margin: 20, padding: 20, backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.error },
  errorText: { color: colors.error, fontSize: 15, marginVertical: 10, textAlign: 'center' },
  retryBtn: { backgroundColor: colors.primary, paddingHorizontal: 20, paddingVertical: 8, borderRadius: radius.sm },
  retryTxt: { color: colors.textInverted, fontWeight: 'bold' },

  footer: { alignItems: 'center', paddingVertical: 24 },
  footerMain: { color: '#FFFFFF', fontWeight: '600', fontSize: 13 },
  footerSub: { color: 'rgba(255, 255, 255, 0.7)', fontSize: 11, marginTop: 3 },

  bottomNav: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', backgroundColor: colors.background, paddingVertical: 10, paddingBottom: 22, borderTopWidth: 1, borderTopColor: colors.border, ...shadows.header },
  navItem: { flex: 1, alignItems: 'center', gap: 3 },
  navLabel: { fontSize: 10, color: colors.textSecondary, fontWeight: '500' },
  navLabelActive: { color: colors.primary, fontWeight: '700' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: colors.background, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, paddingBottom: 36, overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
  modalHandle: { width: 40, height: 4, backgroundColor: colors.border, borderRadius: 2, alignSelf: 'center', marginTop: 12, marginBottom: 0 },
  modalGradient: { alignItems: 'center', padding: 28, gap: 6, borderBottomWidth: 1, borderBottomColor: colors.border },
  modalBusNo: { fontSize: 28, fontWeight: '800', color: colors.textPrimary, marginTop: 4 },
  modalRoute: { fontSize: 13, color: colors.textSecondary, textAlign: 'center' },
  modalStats: { flexDirection: 'row', margin: 16, backgroundColor: colors.surface, borderRadius: radius.md, padding: 16, borderWidth: 1, borderColor: colors.border },
  modalStat: { flex: 1, alignItems: 'center', gap: 4 },
  modalStatValue: { fontSize: 15, fontWeight: '800', color: colors.textPrimary, textTransform: 'capitalize' },
  modalStatLabel: { fontSize: 11, color: colors.textMuted },
  modalActions: { flexDirection: 'row', gap: 10, marginHorizontal: 16, marginBottom: 10 },
  btnPrimary: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: colors.primary, paddingVertical: 14, borderRadius: radius.md },
  btnPrimaryText: { color: colors.textInverted, fontWeight: '700', fontSize: 15 },
  btnOutline: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.primary },
  btnOutlineText: { color: colors.primary, fontWeight: '700', fontSize: 15 },
  closeBtn: { alignItems: 'center', paddingVertical: 10 },
  closeBtnText: { color: colors.textSecondary, fontSize: 14 },
});