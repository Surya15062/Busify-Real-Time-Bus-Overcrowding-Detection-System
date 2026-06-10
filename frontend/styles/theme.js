// ─── Busify Theme System (Premium Dark Fintech) ───────────────────────────────

export const colors = {
    // Brand
    primary: '#FACC15', // Accent Gold
    primaryLight: '#EAB308', // Secondary Gold
    primaryPale: '#2A2A2A', // Dark wrapper
    primaryGrad: ['#0F0F0F', '#1F1F1F'],

    // Background
    background: '#0F0F0F',
    surface: '#1A1A1A',
    card: '#1F1F1F',

    // Text
    textPrimary: '#FFFFFF',
    textSecondary: '#A1A1AA',
    textMuted: '#9CA3AF',
    textWhite: '#FFFFFF',
    textInverted: '#000000', // For text on gold background

    // Crowd
    low: '#22C55E',
    lowBg: '#1A2E20', // Darker tinted bg
    moderate: '#FACC15',
    moderateBg: '#332D10', // Darker tinted bg
    high: '#EF4444',
    highBg: '#3A1C1C', // Darker tinted bg
    overcrowded: '#DC2626',
    overcrowdedBg: '#3A1C1C',

    // Utility
    border: '#2A2A2A',
    divider: '#2A2A2A',
    success: '#22C55E',
    warning: '#FACC15',
    error: '#EF4444',
};

export const radius = {
    sm: 12,
    md: 16,
    lg: 20,
    xl: 24,
    full: 999,
};

export const spacing = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
};

export const shadows = {
    card: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 8,
    },
    header: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.4,
        shadowRadius: 16,
        elevation: 10,
    },
    fab: {
        shadowColor: '#FACC15',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 12,
    },
};

export const typography = {
    h1: { fontSize: 28, fontWeight: '800', color: colors.textPrimary, letterSpacing: -0.5 },
    h2: { fontSize: 22, fontWeight: '800', color: colors.textPrimary },
    h3: { fontSize: 18, fontWeight: '700', color: colors.textPrimary },
    body: { fontSize: 15, fontWeight: '400', color: colors.textPrimary },
    caption: { fontSize: 12, fontWeight: '500', color: colors.textSecondary },
    label: { fontSize: 11, fontWeight: '600', color: colors.textMuted, letterSpacing: 0.5 },
};

export const getCrowdConfig = (level, currentColors = colors) => {
    const l = level?.toLowerCase();
    if (l === 'low') return { color: currentColors.low, bg: currentColors.lowBg, bar: '30%', label: 'Low', icon: 'checkmark-circle' };
    if (l === 'moderate') return { color: currentColors.moderate, bg: currentColors.moderateBg, bar: '65%', label: 'Moderate', icon: 'warning' };
    if (l === 'high') return { color: currentColors.error, bg: currentColors.highBg, bar: '90%', label: 'High', icon: 'alert-circle' };
    if (l === 'overcrowded') return { color: currentColors.overcrowded, bg: currentColors.overcrowdedBg, bar: '100%', label: 'Overcrowded', icon: 'close-circle' };
    return { color: currentColors.success, bg: currentColors.lowBg, bar: '20%', label: 'Low', icon: 'checkmark-circle' };
};
