import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  USERS: '@halal_eats/users',
  RESTAURANTS: '@halal_eats/restaurants',
  MENU_ITEMS: '@halal_eats/menu_items',
  ORDERS: '@halal_eats/orders',
  CERTIFICATIONS: '@halal_eats/certifications',
  OFFERS: '@halal_eats/offers',
  CURRENT_USER: '@halal_eats/current_user',
} as const;

export async function loadData<T>(key: string, defaultData: T): Promise<T> {
  try {
    const stored = await AsyncStorage.getItem(key);
    if (stored) {
      return JSON.parse(stored);
    }
    await AsyncStorage.setItem(key, JSON.stringify(defaultData));
    return defaultData;
  } catch (error) {
    console.error(`Error loading data for ${key}:`, error);
    return defaultData;
  }
}

export async function saveData<T>(key: string, data: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Error saving data for ${key}:`, error);
  }
}

export async function clearAllData(): Promise<void> {
  try {
    const keys = Object.values(STORAGE_KEYS);
    await AsyncStorage.multiRemove(keys);
  } catch (error) {
    console.error('Error clearing data:', error);
  }
}

export { STORAGE_KEYS };
