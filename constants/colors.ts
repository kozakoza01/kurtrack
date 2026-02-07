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
    primary: '#3B82F6',      // Lighter blue for dark mode
    accent: '#F97316',       // Orange (same)
    success: '#10B981',      // Success Green (same)
    error: '#EF4444',        // Warning Red (same)
    background: '#1F2937',   // Dark background
    card: '#374151',
    text: '#F9FAFB',
    textSecondary: '#9CA3AF',
    border: '#4B5563',
    shadowColor: '#000000',
  },
};

export type ColorScheme = keyof typeof Colors;
