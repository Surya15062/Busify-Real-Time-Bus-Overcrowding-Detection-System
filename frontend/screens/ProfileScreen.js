import React, { useRef, useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Modal, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { shadows } from '../styles/theme';

// Animated section item
function ProfileOption({ icon, title, onPress, iconColor, delay = 0, showArrow = true, currentTheme }) {
  const translateY = useRef(new Animated.Value(20)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 400, delay, useNativeDriver: true }),
      Animated.spring(translateY, { toValue: 0, delay, tension: 60, friction: 9, useNativeDriver: true }),
    ]).start();
  }, [delay, opacity, translateY]);

  return (
    <Animated.View style={{ opacity, transform: [{ translateY }] }}>
      <TouchableOpacity style={styles.optionRow} onPress={onPress} activeOpacity={0.7}>
        <View style={styles.optionLeft}>
          <View style={[styles.iconBox, { backgroundColor: currentTheme.surface, borderColor: currentTheme.border, borderWidth: 1 }]}>
            <Ionicons name={icon} size={19} color={iconColor} />
          </View>
          <Text style={[styles.optionTitle, { color: currentTheme.textPrimary }]}>{title}</Text>
        </View>
        {showArrow && <Ionicons name="chevron-forward" size={18} color={currentTheme.textSecondary} />}
      </TouchableOpacity>
    </Animated.View>
  );
}

const ThemeToggle = ({ isDark, onToggle }) => {
  const animValue = useRef(new Animated.Value(isDark ? 0 : 1)).current;

  useEffect(() => {
    Animated.timing(animValue, {
      toValue: isDark ? 0 : 1,
      duration: 300,
      useNativeDriver: false
    }).start();
  }, [isDark]);

  const thumbPosition = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [6, 44] // Slide distance
  });

  const backgroundColor = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['#1F1F1F', '#CBD5E1'] // Dark vs Light switch background
  });

  const darkOpacity = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0]
  });

  const lightOpacity = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1]
  });

  return (
    <TouchableOpacity activeOpacity={0.8} onPress={onToggle}>
      <Animated.View style={[styles.switchContainer, { backgroundColor }]}>
        <Animated.View style={[styles.switchThumb, { transform: [{ translateX: thumbPosition }] }]}>
          <Animated.View style={{ position: 'absolute', opacity: darkOpacity }}>
            <Ionicons name="moon" size={18} color="#1F1F1F" />
          </Animated.View>
          <Animated.View style={{ position: 'absolute', opacity: lightOpacity }}>
            <Ionicons name="sunny" size={18} color="#FACC15" />
          </Animated.View>
        </Animated.View>
        <View style={styles.switchIconRow}>
          <Animated.View style={{ opacity: lightOpacity }}>
            <Ionicons name="moon" size={16} color="#A1A1AA" />
          </Animated.View>
          <Animated.View style={{ opacity: darkOpacity }}>
            <Ionicons name="sunny" size={18} color="#A1A1AA" />
          </Animated.View>
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
};

export default function ProfileScreen({ navigation }) {
  const [isDarkTheme, setIsDarkTheme] = useState(true);
  const [themeModalVisible, setThemeModalVisible] = useState(false);

  // Dynamic Theme Colors
  const currentTheme = {
    background: isDarkTheme ? '#0F0F0F' : '#FFFFFF',
    card: isDarkTheme ? '#1F1F1F' : '#F5F5F5',
    accent: '#FACC15',
    textPrimary: isDarkTheme ? '#FFFFFF' : '#000000',
    textSecondary: isDarkTheme ? '#A1A1AA' : '#6B7280',
    border: isDarkTheme ? '#2A2A2A' : '#E5E7EB',
    surface: isDarkTheme ? '#1A1A1A' : '#FFFFFF',
    divider: isDarkTheme ? '#2A2A2A' : '#E5E7EB',
    textInverted: isDarkTheme ? '#000000' : '#FFFFFF',
    navInactive: isDarkTheme ? '#A1A1AA' : '#6B7280'
  };

  const avatarScale = useRef(new Animated.Value(0.7)).current;
  const avatarOpacity = useRef(new Animated.Value(0)).current;
  const scrollY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(avatarScale, { toValue: 1, tension: 60, friction: 8, useNativeDriver: true }),
      Animated.timing(avatarOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
    ]).start();
  }, [avatarScale, avatarOpacity]);

  const profileFadeOpacity = scrollY.interpolate({
    inputRange: [0, 80],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const handleDummyPress = () => {
    Alert.alert('Coming Soon', 'This feature is for demonstration purposes and will be available soon.');
  };

  const sections = [
    {
      title: 'MY DETAILS',
      items: [
        { icon: 'person-circle-outline', title: 'Personal Information', color: currentTheme.accent, delay: 100, onPress: handleDummyPress },
      ]
    },
    {
      title: 'PREFERENCES',
      items: [
        { icon: 'globe-outline', title: 'Country', color: currentTheme.accent, delay: 200, onPress: handleDummyPress },
        { icon: 'color-palette-outline', title: 'App Theme', color: currentTheme.accent, delay: 250, onPress: () => setThemeModalVisible(true) },
        { icon: 'notifications-outline', title: 'Notifications', color: currentTheme.accent, delay: 300, onPress: handleDummyPress },
        { icon: 'warning-outline', title: 'SOS Emergency', color: '#EF4444', delay: 350, onPress: handleDummyPress },
      ]
    },
    {
      title: 'MORE',
      items: [
        { icon: 'settings-outline', title: 'Account Settings', color: currentTheme.textSecondary, delay: 400, onPress: handleDummyPress },
        { icon: 'help-circle-outline', title: 'Help & Support', color: '#22C55E', delay: 450, onPress: handleDummyPress },
      ]
    },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: currentTheme.background }]}>

      {navigation.canGoBack() && (
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </TouchableOpacity>
      )}

      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
      >

        {/* Profile Avatar Section */}
        <Animated.View style={[styles.profileSection, { opacity: profileFadeOpacity }]}>
          <Animated.View style={[styles.avatarWrap, { opacity: avatarOpacity, transform: [{ scale: avatarScale }] }]}>
            <Ionicons name="person" size={44} color="#FFFFFF" />
          </Animated.View>
          <Text style={styles.username}>Surya</Text>
          <Text style={styles.handle}>@Surya.Busify</Text>
        </Animated.View>

        {/* Options Sections */}
        {sections.map((section) => (
          <View key={section.title} style={styles.sectionContainer}>
            <Text style={[styles.sectionTitle, { color: currentTheme.textSecondary }]}>{section.title}</Text>
            <View style={[styles.card, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
              {section.items.map((item, idx) => (
                <View key={item.title}>
                  <ProfileOption
                    icon={item.icon}
                    title={item.title}
                    iconColor={item.color}
                    delay={item.delay}
                    onPress={item.onPress}
                    currentTheme={currentTheme}
                  />
                  {idx < section.items.length - 1 && <View style={[styles.divider, { backgroundColor: currentTheme.divider }]} />}
                </View>
              ))}
            </View>
          </View>
        ))}

        {/* Logout */}
        <TouchableOpacity style={[styles.logoutBtn, { backgroundColor: currentTheme.surface }]} onPress={() => navigation.replace('Login')}>
          <Ionicons name="log-out-outline" size={20} color={'#EF4444'} />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        <View style={{ height: 100 }} />
      </Animated.ScrollView>

      {/* Theme Modal */}
      <Modal visible={themeModalVisible} transparent animationType="fade" onRequestClose={() => setThemeModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
            <Text style={[styles.modalTitle, { color: currentTheme.textPrimary }]}>App Theme</Text>
            <Text style={[styles.modalSubtitle, { color: currentTheme.textSecondary }]}>
              {isDarkTheme ? 'Dark Mode (Default)' : 'Light Mode'}
            </Text>

            <View style={styles.themeToggleWrapper}>
              <ThemeToggle isDark={isDarkTheme} onToggle={() => setIsDarkTheme(!isDarkTheme)} />
            </View>

            <TouchableOpacity style={[styles.closeBtn, { backgroundColor: currentTheme.accent }]} onPress={() => setThemeModalVisible(false)}>
              <Text style={[styles.closeBtnText, { color: currentTheme.textInverted }]}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Bottom Nav */}
      <View style={[styles.bottomNav, { backgroundColor: currentTheme.background, borderTopColor: currentTheme.border }]}>
        {[
          { icon: 'home-outline', label: 'Home', screen: 'Home', active: false },
          { icon: 'bus-outline', label: 'Buses', screen: 'Buses', active: false },
          { icon: 'map-outline', label: 'Map', screen: 'Map', active: false },
          { icon: 'person', label: 'Profile', screen: null, active: true },
        ].map(({ icon, label, screen, active }) => (
          <TouchableOpacity key={label} style={styles.navItem} onPress={() => screen && navigation.navigate(screen)}>
            <Ionicons name={icon} size={24} color={active ? currentTheme.accent : currentTheme.navInactive} />
            <Text style={[styles.navLabel, active ? { color: currentTheme.accent, fontWeight: '700' } : { color: currentTheme.navInactive }]}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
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
  headerTitle: { fontSize: 28, fontWeight: '700' },
  scroll: { paddingHorizontal: 20, paddingBottom: 100 },
  profileSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
    marginBottom: 20
  },
  avatarWrap: {
    width: 90, height: 90, borderRadius: 45, backgroundColor: '#F5C518',
    alignItems: 'center', justifyContent: 'center', marginBottom: 12, ...shadows.card
  },
  username: { fontSize: 22, fontWeight: '600', color: '#FFFFFF' },
  handle: { fontSize: 14, color: '#9A9A9A', marginTop: 2 },
  sectionContainer: { marginBottom: 20 },
  sectionTitle: {
    fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8,
    marginBottom: 8, marginLeft: 4
  },
  card: {
    borderRadius: 20, overflow: 'hidden', borderWidth: 1,
    ...shadows.card, paddingVertical: 4
  },
  divider: { height: 1, marginLeft: 56 },
  optionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 16 },
  optionLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBox: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  optionTitle: { fontSize: 15, fontWeight: '500' },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    marginTop: 8, paddingVertical: 16, borderRadius: 20, borderWidth: 1, borderColor: '#EF4444'
  },
  logoutText: { color: '#EF4444', fontWeight: '700', fontSize: 15 },
  bottomNav: {
    position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row',
    paddingVertical: 10, paddingBottom: 22, borderTopWidth: 1, ...shadows.header
  },
  navItem: { flex: 1, alignItems: 'center', gap: 3 },
  navLabel: { fontSize: 10, fontWeight: '500' },

  // Modal & Switch
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center', alignItems: 'center'
  },
  modalContent: {
    width: 280, borderRadius: 24, padding: 24,
    alignItems: 'center', borderWidth: 1, ...shadows.card
  },
  modalTitle: { fontSize: 20, fontWeight: '700', marginBottom: 4 },
  modalSubtitle: { fontSize: 14, marginBottom: 24 },
  themeToggleWrapper: { marginBottom: 24 },
  closeBtn: {
    paddingVertical: 12, paddingHorizontal: 24, borderRadius: 16, width: '100%', alignItems: 'center'
  },
  closeBtnText: { fontWeight: '700', fontSize: 16 },

  switchContainer: {
    width: 80, height: 42, borderRadius: 30, padding: 6, justifyContent: 'center'
  },
  switchThumb: {
    width: 30, height: 30, borderRadius: 15, backgroundColor: '#FFFFFF',
    alignItems: 'center', justifyContent: 'center', position: 'absolute', zIndex: 10,
    shadowColor: '#000', shadowOpacity: 0.2, shadowOffset: { width: 0, height: 2 }, shadowRadius: 4, elevation: 4
  },
  switchIconRow: {
    flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4, alignItems: 'center'
  }
});