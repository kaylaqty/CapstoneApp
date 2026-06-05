// Shared color + spacing tokens, aligned with the architecture diagram's palette.
export const colors = {
  primary: '#4F46E5',
  primaryDark: '#3730A3',
  primaryLight: '#EEF2FF',
  accent: '#F59E0B',
  success: '#16A34A',
  successLight: '#DCFCE7',
  danger: '#DC2626',
  dangerLight: '#FEE2E2',
  warning: '#D97706',
  text: '#111827',
  textMuted: '#6B7280',
  border: '#E5E7EB',
  card: '#FFFFFF',
  background: '#F8FAFC',
  white: '#FFFFFF',
};

// Per-role accent colors (User Management section of the diagram).
export const roleColors: Record<string, string> = {
  student: '#16A34A',
  teacher: '#2563EB',
  parent: '#7C3AED',
  admin: '#DC2626',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
};
