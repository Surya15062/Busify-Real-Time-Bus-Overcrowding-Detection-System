import { useTheme } from '../context/ThemeContext';
import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Switch,
    ScrollView,
    Alert,
    TextInput
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { radius, shadows } from '../styles/theme';

export default function SettingsScreen({ navigation }) {
  const { isDarkMode, toggleTheme } = useTheme();
  const setIsDarkMode = toggleTheme;
  const { currentTheme: colors } = useTheme();
  const styles = getStyles(colors);
  const [language, setLanguage] = useState('English');
  const [feedback, setFeedback] = useState('');
  const [rating, setRating] = useState(0);

  const toggleDarkMode = () => setIsDarkMode((prev) => !prev);

  const submitFeedback = () => {
    Alert.alert('Thank you!', 'Your feedback has been submitted.');
    setFeedback('');
  };

  const handleStarPress = (value) => {
    setRating(value);
    Alert.alert('Thank you!', `You rated us ${value} star(s).`);
    setTimeout(() => setRating(0), 1000);
  };

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log Out', style: 'destructive', onPress: () => navigation.replace('Login') }
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>

      {/* Header with Back Button */}
      <View style={styles.headerContainer}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Account Settings</Text>
        <View style={{ width: 24 }} /> {/* Spacer for centering */}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Account Actions Section */}
        <Text style={styles.sectionTitle}>Account</Text>
        <View style={styles.cardSection}>
          <TouchableOpacity style={styles.optionRow}>
            <Text style={styles.optionTitle}>Edit Profile</Text>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.optionRow}>
            <Text style={styles.optionTitle}>Change Password</Text>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* App Preferences Section */}
        <Text style={styles.sectionTitle}>App Preferences</Text>
        <View style={styles.cardSection}>
          <View style={styles.optionRow}>
            <Text style={styles.optionTitle}>Dark Mode</Text>
            <Switch
              value={isDarkMode}
              onValueChange={toggleDarkMode}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.textPrimary}
            />
          </View>
          <View style={styles.divider} />
          <View style={[styles.optionRow, { flexDirection: 'column', alignItems: 'flex-start' }]}>
            <Text style={[styles.optionTitle, { marginBottom: 5 }]}>Language</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={language}
                onValueChange={(itemValue) => setLanguage(itemValue)}
                style={styles.picker}
                dropdownIconColor={colors.textPrimary}
              >
                <Picker.Item label="English" value="English" color={colors.textInverted} />
                <Picker.Item label="Hindi" value="Hindi" color={colors.textInverted} />
                <Picker.Item label="Tamil" value="Tamil" color={colors.textInverted} />
              </Picker>
            </View>
          </View>
        </View>

        {/* Feedback Section */}
        <Text style={styles.sectionTitle}>Feedback & Rating</Text>
        <View style={styles.cardSection}>
          <View style={styles.innerPadding}>
            <Text style={styles.label}>Rate Your Experience</Text>
            <View style={styles.starContainer}>
              {[1, 2, 3, 4, 5].map((value) => (
                <TouchableOpacity key={value} onPress={() => handleStarPress(value)}>
                  <Ionicons
                    name={value <= rating ? 'star' : 'star-outline'}
                    size={36}
                    color={colors.primary}
                    style={{ marginHorizontal: 6 }}
                  />
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.innerPadding}>
            <Text style={styles.label}>Write Feedback</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Tell us how we can improve..."
              placeholderTextColor={colors.textMuted}
              multiline
              value={feedback}
              onChangeText={setFeedback}
            />
            <TouchableOpacity style={styles.submitButton} onPress={submitFeedback}>
              <Text style={styles.submitButtonText}>Submit Feedback</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* App Info Section */}
        <Text style={styles.sectionTitle}>About</Text>
        <View style={styles.cardSection}>
          <View style={styles.innerPadding}>
            <View style={styles.appInfoRow}>
              <Ionicons name="information-circle" size={24} color={colors.primary} />
              <Text style={styles.appInfoText}>
                This app shows real-time crowd detection on buses using AI and camera vision.
              </Text>
            </View>
          </View>
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color={colors.error} />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const getStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: colors.textPrimary },
  backButton: { padding: 5, marginLeft: -5 },
  scrollContent: { padding: 20, paddingBottom: 40 },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 10,
    marginLeft: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  cardSection: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
    overflow: 'hidden',
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  optionTitle: { fontSize: 16, color: colors.textPrimary, fontWeight: '500' },
  divider: { height: 1, backgroundColor: colors.divider },
  innerPadding: { padding: 20 },
  label: { fontSize: 15, fontWeight: '600', color: colors.textSecondary, marginBottom: 12 },
  pickerContainer: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    marginTop: 5,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  picker: { height: 50, width: '100%', color: colors.textPrimary },
  starContainer: { flexDirection: 'row', justifyContent: 'center', marginBottom: 10 },
  textInput: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: 15,
    height: 100,
    textAlignVertical: 'top',
    fontSize: 15,
    color: colors.textPrimary,
  },
  submitButton: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: radius.sm,
    alignItems: 'center',
    marginTop: 15,
  },
  submitButtonText: { color: colors.textInverted, fontWeight: '700', fontSize: 15 },
  appInfoRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  appInfoText: { flex: 1, fontSize: 14, color: colors.textSecondary, lineHeight: 20 },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    paddingVertical: 16,
    borderRadius: radius.md,
    gap: 8,
    marginTop: 10,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: colors.error,
  },
  logoutText: { color: colors.error, fontWeight: 'bold', fontSize: 16 },
});