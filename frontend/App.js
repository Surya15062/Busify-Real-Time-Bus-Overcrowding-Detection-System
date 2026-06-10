import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { createStackNavigator, CardStyleInterpolators } from '@react-navigation/stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

// Import all your screens
import HomeScreen from './screens/HomeScreen';
import MapScreen from './screens/MapScreen';
import SettingsScreen from './screens/SettingsScreen';
import ProfileScreen from './screens/ProfileScreen';
import BusDetailsScreen from './screens/BusDetailsScreen';
import BusesScreen from './screens/BusesScreen';
import LoginScreen from './screens/LoginScreen';

const Stack = createStackNavigator();

const AppNavigator = () => {
  const { currentTheme: colors, isDarkMode } = useTheme();
  
  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <NavigationContainer>
          <StatusBar style={isDarkMode ? "light" : "dark"} />
          <Stack.Navigator
            initialRouteName="Login"
            screenOptions={{
              headerShown: false, // Hides default top header
              animationEnabled: true, // Enable smooth transitions
              gestureEnabled: true, // Allow swipe back gesture
              gestureDirection: 'horizontal',
              cardStyleInterpolator: CardStyleInterpolators.forFadeFromBottomAndroid, // Very fast, seamless fade & slide
              transitionSpec: {
                open: { animation: 'timing', config: { duration: 200 } }, // Quick snappy transitions
                close: { animation: 'timing', config: { duration: 200 } },
              },
            }}
          >
            {/* Main Bottom Tab Screens */}
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Buses" component={BusesScreen} />
            <Stack.Screen name="Map" component={MapScreen} />
            <Stack.Screen name="Profile" component={ProfileScreen} />

            {/* Inner Screens (Accessed by tapping buttons/cards) */}
            <Stack.Screen name="Settings" component={SettingsScreen} />
            <Stack.Screen name="BusDetails" component={BusDetailsScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <AppNavigator />
    </ThemeProvider>
  );
}