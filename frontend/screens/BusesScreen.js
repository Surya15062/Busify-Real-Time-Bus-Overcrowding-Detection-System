import { useTheme } from '../context/ThemeContext';
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons as Icon } from '@expo/vector-icons';
import { getAllBuses } from '../services/api';
import { shadows, getCrowdConfig } from '../styles/theme';
import SearchBar from '../components/SearchBar';
import AnimatedBusCard from '../components/AnimatedBusCard';
import SkeletonCard from '../components/SkeletonCard';

const ROUTE_MAP = {
  '70V': 'CMBT (Koyambedu) -> KCBT (Kilambakkam)',
  '570': 'CMBT (Koyambedu) -> Siruseri IT Park',
  '104C': 'KCBT (Kilambakkam) -> CMBT (Koyambedu)',
  '21G': 'Tambaram -> Broadway',
};

export default function BusesScreen({ navigation }) {
  const { currentTheme: colors } = useTheme();
  const styles = getStyles(colors);
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const loadBuses = useCallback(async () => {
    try {
      setErrorMsg(null);
      const data = await getAllBuses();
      const filtered = data.filter(bus => bus.status !== 'offline');
      setBuses(filtered);
    } catch (err) {
      setErrorMsg('Unable to load bus data.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadBuses();
    const interval = setInterval(loadBuses, 10000);
    return () => clearInterval(interval);
  }, [loadBuses]);

  const onRefresh = () => {
    setRefreshing(true);
    loadBuses();
  };

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      {navigation.canGoBack() && (
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
      )}
      <Text style={styles.headerTitle}>Available Buses</Text>
    </View>
  );

  const renderEmpty = () => {
    if (loading) {
      return (
        <View style={{ marginTop: 20 }}>
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </View>
      );
    }
    if (errorMsg) return null;
    return <Text style={styles.noBusesText}>There is no bus available</Text>;
  };

  const filtered = buses.filter(b =>
    b.busNo?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.container}>
      {renderHeader()}

      <View style={styles.searchSection}>
        <SearchBar value={searchQuery} onChangeText={setSearchQuery} />
      </View>

      {errorMsg ? (
        <View style={styles.centered}>
          <Icon name="warning-outline" size={32} color={'#EF4444'} />
          <Text style={{ color: '#EF4444', marginVertical: 10 }}>{errorMsg}</Text>
          <TouchableOpacity onPress={loadBuses} style={styles.retryBtn}>
            <Text style={styles.retryTxt}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item._id || item.busNo}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} tintColor={colors.primary} />
          }
          ListEmptyComponent={renderEmpty}
          ListFooterComponent={<View style={{ height: 100 }} />}
          renderItem={({ item, index }) => (
            <AnimatedBusCard
              index={index % 10}
              busNumber={item.busNo}
              routeName={ROUTE_MAP[item.busNo] || 'Chennai MTC Route'}
              passengers={item.headCount}
              crowdStatus={item.crowdLevel}
              onPress={() => navigation.navigate('BusDetails', { bus: item })}
            />
          )}
        />
      )}

      {/* Bottom Navigation Bar */}
      <View style={styles.bottomNav}>
        {[
          { icon: 'home-outline', label: 'Home', screen: 'Home', active: false },
          { icon: 'bus', label: 'Buses', screen: 'Buses', active: true },
          { icon: 'map-outline', label: 'Map', screen: 'Map', active: false },
          { icon: 'person-outline', label: 'Profile', screen: 'Profile', active: false },
        ].map(({ icon, label, screen, active }) => (
          <TouchableOpacity key={label} style={styles.navItem} onPress={() => navigation.navigate(screen)}>
            <Icon name={icon} size={24} color={active ? colors.primary : colors.textSecondary} />
            <Text style={[styles.navText, active && styles.navTextActive]}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const getStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  headerContainer: {
    paddingTop: 16,
    paddingHorizontal: 20,
    paddingBottom: 10,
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
  searchSection: {
    marginTop: 20, // Header -> First section spacing
    marginBottom: 12,
  },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 20 },
  noBusesText: { textAlign: 'center', color: colors.textSecondary, marginTop: 40 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  retryBtn: { backgroundColor: colors.primary, paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20 },
  retryTxt: { color: colors.textInverted, fontWeight: 'bold' },

  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.background,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 10,
    paddingBottom: 22,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    ...shadows.header,
  },
  navItem: { flex: 1, alignItems: 'center', gap: 3 },
  navText: { fontSize: 10, color: colors.textSecondary, fontWeight: '500' },
  navTextActive: { color: colors.primary, fontWeight: '700' },
});