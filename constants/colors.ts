export const Colors = {
  light: {
    primary: '#1E3A8A',      // Navy
    accent: '#F97316',       // Orange
    success: '#10B981',      // Success Green
    error: '#EF4444',        // Warning Red
    background: '#F9FAFB',   // Light background
    card: '#FFFFFF',
    text: '#111827',
    textSecondary: '#6B7280',
    border: '#E5E7EB',
    shadowColor: '#000000',
  },
  dark: {
    primary: '#1E3A8A',      // Navy (consistent with light mode)
    accent: '#F97316',       // Orange (same)
    success: '#10B981',      // Success Green (same)
    error: '#EF4444',        // Warning Red (same)
    background: '#0F172A',   // Dark navy background
    card: '#1E293B',         // Dark card background
    text: '#F1F5F9',         // Light text
    textSecondary: '#94A3B8', // Secondary text
    border: '#334155',       // Border color
    shadowColor: '#000000',
  },
};

export type ColorScheme = keyof typeof Colors;
