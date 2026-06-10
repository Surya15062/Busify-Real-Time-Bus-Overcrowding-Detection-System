import React, { createContext, useContext, useState, useEffect } from 'react';
import { colors as baseColors } from '../styles/theme';

const darkTheme = {
  ...baseColors,
  background: '#0F0F0F',
  surface: '#1A1A1A',
  card: '#1F1F1F',
  textPrimary: '#FFFFFF',
  textSecondary: '#A1A1AA',
  textMuted: '#9CA3AF',
  textWhite: '#FFFFFF',
  textInverted: '#000000',
  border: '#2A2A2A',
  divider: '#2A2A2A',
  navInactive: '#A1A1AA',
  accent: baseColors.primary,
};

const lightTheme = {
  ...baseColors,
  background: '#FFFFFF',
  surface: '#FFFFFF',
  card: '#F5F5F5',
  textPrimary: '#000000',
  textSecondary: '#6B7280',
  textMuted: '#9CA3AF',
  textWhite: '#FFFFFF',
  primaryGrad: ['#FFFFFF', '#F5F5F5'],
  textInverted: '#000000',
  border: '#E5E7EB',
  divider: '#E5E7EB',
  navInactive: '#6B7280',
  accent: baseColors.primary,
  lowBg: '#DCFCE7',
  moderateBg: '#FEF9C3',
  highBg: '#FEE2E2',
  overcrowdedBg: '#FEE2E2',
  low: '#16A34A', // slightly darker green for light mode contrast
  moderate: '#D97706', // amber for readable text in light mode
  success: '#16A34A', // same as low
};

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(true);

  const toggleTheme = () => setIsDarkMode(prev => !prev);
  const currentTheme = isDarkMode ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleTheme, currentTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
