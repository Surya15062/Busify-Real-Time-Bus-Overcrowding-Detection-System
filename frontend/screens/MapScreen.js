import { useTheme } from '../context/ThemeContext';
import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, Dimensions, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker, Callout, PROVIDER_GOOGLE } from 'react-native-maps';
import { Ionicons as Icon } from '@expo/vector-icons';
import { getAllBuses } from '../services/api';
import { radius, shadows, getCrowdConfig } from '../styles/theme';

const { width } = Dimensions.get('window');

const MapScreen = ({ route, navigation }) => {
  const { isDarkMode, currentTheme: colors } = useTheme();
  const styles = getStyles(colors);
  const initialBus = route.params?.bus || null;
  const [buses, setBuses] = useState(initialBus ? [initialBus] : []);
  const [selectedBus, setSelectedBus] = useState(initialBus);
  const [loading, setLoading] = useState(!initialBus);

  const [region, setRegion] = useState({
    latitude: initialBus?.latitude || 13.0827,
    longitude: initialBus?.longitude || 80.2707,
    latitudeDelta: initialBus ? 0.01 : 0.1,
    longitudeDelta: initialBus ? 0.01 : 0.1,
  });

  const loadBuses = useCallback(async () => {
    try {
      const data = await getAllBuses();
      const activeBuses = data.filter(b => b.status !== 'offline');
      setBuses(activeBuses);

      if (selectedBus) {
        const liveSelected = activeBuses.find(b => b.busNo === selectedBus.busNo);
        if (liveSelected) setSelectedBus(liveSelected);
      }
    } catch (err) {
      console.error('Map loading error:', err.message);
    } finally {
      setLoading(false);
    }
  }, [selectedBus]);

  useEffect(() => {
    loadBuses();
    const interval = setInterval(loadBuses, 10000);
    return () => clearInterval(interval);
  }, [loadBuses]);

  const handleMarkerPress = (bus) => {
    setSelectedBus(bus);
    setRegion({
      latitude: bus.latitude,
      longitude: bus.longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    });
  };

  const darkMapStyle = [
    { elementType: 'geometry', stylers: [{ color: '#242f3e' }] },
    { elementType: 'labels.text.stroke', stylers: [{ color: '#242f3e' }] },
    { elementType: 'labels.text.fill', stylers: [{ color: '#746855' }] },
    { featureType: 'administrative.locality', elementType: 'labels.text.fill', stylers: [{ color: '#d59563' }] },
    { featureType: 'poi', elementType: 'labels.text.fill', stylers: [{ color: '#d59563' }] },
    { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#263c3f' }] },
    { featureType: 'poi.park', elementType: 'labels.text.fill', stylers: [{ color: '#6b9a76' }] },
    { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#38414e' }] },
    { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#212a37' }] },
    { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#9ca5b3' }] },
    { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#746855' }] },
    { featureType: 'road.highway', elementType: 'geometry.stroke', stylers: [{ color: '#1f2835' }] },
    { featureType: 'road.highway', elementType: 'labels.text.fill', stylers: [{ color: '#f3d19c' }] },
    { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#17263c' }] },
    { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#515c6d' }] },
    { featureType: 'water', elementType: 'labels.text.stroke', stylers: [{ color: '#17263c' }] },
  ];

  return (
    <SafeAreaView style={styles.container}>

      {navigation.canGoBack() && (
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={22} color="#FFFFFF" />
        </TouchableOpacity>
      )}

      <View style={styles.mapWrap}>
        <MapView
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          region={region}
          onRegionChangeComplete={setRegion}
          customMapStyle={isDarkMode ? darkMapStyle : []}
        >
          {buses.map(bus => {
            if (!bus.latitude || !bus.longitude) return null;
            return (
              <Marker
                key={bus._id || bus.busNo}
                coordinate={{ latitude: bus.latitude, longitude: bus.longitude }}
                title={`Bus ${bus.busNo}`}
                description={`${bus.crowdLevel} Crowd - ${bus.headCount} People`}
                onPress={() => handleMarkerPress(bus)}
              >
                <View style={[styles.markerContainer, { borderColor: getCrowdConfig(bus.crowdLevel, colors).color }]}>
                  <Icon name="bus" size={20} color={getCrowdConfig(bus.crowdLevel, colors).color} />
                </View>

                <Callout tooltip>
                  <View style={styles.calloutContainer}>
                    <Text style={styles.calloutTitle}>Bus {bus.busNo}</Text>
                    <Text style={styles.calloutSub}>Crowd: {bus.crowdLevel}</Text>
                    <Text style={styles.calloutSub}>Passengers: {bus.headCount}</Text>
                  </View>
                </Callout>
              </Marker>
            );
          })}
        </MapView>
        
        {loading && buses.length === 0 && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={[styles.loadingText, { color: colors.textPrimary }]}>Connecting to live map...</Text>
          </View>
        )}

        {selectedBus && (
          <TouchableOpacity
            style={styles.infoCard}
            activeOpacity={0.9}
            onPress={() => navigation.navigate('BusDetails', { bus: selectedBus })}
          >
            <View style={styles.infoRow}>
              <View>
                <Text style={styles.infoLabel}>Tracking Bus</Text>
                <Text style={styles.infoValue}>{selectedBus.busNo}</Text>
                <Text style={[styles.infoLabel, { marginTop: 4 }]}>Tap for details</Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: getCrowdConfig(selectedBus.crowdLevel, colors).bg }]}>
                <Text style={[styles.statusText, { color: getCrowdConfig(selectedBus.crowdLevel, colors).color }]}>
                  {selectedBus.crowdLevel} Crowd
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.bottomNav}>
        {[
          { icon: 'home-outline', label: 'Home', screen: 'Home', active: false },
          { icon: 'bus-outline', label: 'Buses', screen: 'Buses', active: false },
          { icon: 'map', label: 'Map', screen: 'Map', active: true },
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
};

const getStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  backButton: {
    position: 'absolute',
    top: 55,
    left: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  mapWrap: {
    flex: 1,
    position: 'relative',
    marginBottom: 60,
  },
  map: { flex: 1 },
  loadingOverlay: {
    position: 'absolute',
    top: 60,
    alignSelf: 'center',
    backgroundColor: colors.card,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  loadingText: {
    marginLeft: 8,
    fontWeight: '600',
    fontSize: 13,
  },
  markerContainer: { backgroundColor: colors.card, padding: 5, borderRadius: 20, borderWidth: 2, elevation: 5, shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 5 },
  infoCard: { position: 'absolute', bottom: 20, alignSelf: 'center', width: width * 0.9, backgroundColor: colors.card, borderRadius: 20, padding: 20, borderWidth: 1, borderColor: colors.border, elevation: 10, shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 15 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  infoLabel: { fontSize: 12, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 1 },
  infoValue: { fontSize: 24, fontWeight: 'bold', color: colors.textPrimary },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, borderWidth: 1, borderColor: colors.border },
  statusText: { fontWeight: 'bold', fontSize: 14 },
  calloutContainer: { backgroundColor: colors.card, padding: 10, borderRadius: 10, borderWidth: 1, borderColor: colors.border, width: 150 },
  calloutTitle: { fontWeight: 'bold', fontSize: 16, color: colors.textPrimary, marginBottom: 5 },
  calloutSub: { fontSize: 12, color: colors.textSecondary },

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

export default MapScreen;