export const COLORS = {
  primary: '#FF6B35',
  primaryDark: '#E85A2A',
  primaryLight: '#FFE8E0',
  secondary: '#4ECDC4',
  success: '#00C851',
  warning: '#FFB700',
  danger: '#FF4444',
  info: '#17A2B8',
  dark: '#2D3436',
  gray: '#636E72',
  lightGray: '#B2BEC3',
  veryLightGray: '#DFE6E9',
  white: '#FFFFFF',
  background: '#F8F9FA',
  cardBackground: '#FFFFFF',
  border: '#E0E0E0',
  text: '#2D3436',
  textLight: '#636E72',
  textMuted: '#95A5A6',
  halal: '#00C851',
  rating: '#FFB700',
} as const;

export const CUISINE_TYPES = [
  'Burgers',
  'Pizza',
  'Healthy',
  'Japanese',
  'Mexican',
  'American',
  'Italian',
  'Chinese',
  'Indian',
  'Thai',
  'Mediterranean',
  'Middle Eastern',
  'Korean',
  'Vietnamese',
  'French',
  'Greek',
] as const;

export const DIETARY_PREFERENCES = [
  'Halal',
  'Vegetarian',
  'Vegan',
  'Gluten-Free',
] as const;

export const PRICE_RANGES = [
  { id: '$', label: '$', min: 0, max: 10 },
  { id: '$$', label: '$$', min: 10, max: 20 },
  { id: '$$$', label: '$$$', min: 20, max: 40 },
  { id: '$$$$', label: '$$$$', min: 40, max: 1000 },
] as const;

export const SORT_OPTIONS = [
  { id: 'relevance', label: 'Relevance' },
  { id: 'rating', label: 'Top Rated' },
  { id: 'fastest', label: 'Fastest' },
  { id: 'priceLowToHigh', label: 'Price: Low to High' },
  { id: 'priceHighToLow', label: 'Price: High to Low' },
] as const;

export const ORDER_STATUS_LABELS: Record<string, string> = {
  pending: 'Order Placed',
  confirmed: 'Confirmed',
  preparing: 'Preparing',
  ready: 'Ready for Pickup',
  delivering: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export const ORDER_STATUS_COLORS: Record<string, string> = {
  pending: COLORS.warning,
  confirmed: COLORS.secondary,
  preparing: COLORS.primary,
  ready: COLORS.success,
  delivering: COLORS.primary,
  delivered: COLORS.success,
  cancelled: COLORS.danger,
};

export const DEFAULT_USER_LOCATION = {
  latitude: 40.7128,
  longitude: -74.0060,
  address: '123 Main Street, New York',
};

export const TAX_RATE = 0.08;
export const SERVICE_FEE = 2.99;
