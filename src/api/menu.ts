import { MenuItem } from '../utils/types';
import { loadData, saveData, STORAGE_KEYS } from './storage';
import { INITIAL_MENU_ITEMS } from '../mock/data';

export async function getMenuItems(): Promise<MenuItem[]> {
  return loadData<MenuItem[]>(STORAGE_KEYS.MENU_ITEMS, INITIAL_MENU_ITEMS);
}

export async function getMenuItemById(id: string): Promise<MenuItem | null> {
  const items = await getMenuItems();
  return items.find(item => item.id === id) || null;
}

export async function getMenuItemsByRestaurant(restaurantId: string): Promise<MenuItem[]> {
  const items = await getMenuItems();
  return items.filter(item => item.restaurantId === restaurantId);
}

export async function getPopularMenuItems(limit: number = 10): Promise<MenuItem[]> {
  const items = await getMenuItems();
  return items.filter(item => item.isPopular && item.isAvailable).slice(0, limit);
}

export async function createMenuItem(data: Omit<MenuItem, 'id' | 'createdAt'>): Promise<MenuItem> {
  const items = await getMenuItems();
  const newItem: MenuItem = {
    ...data,
    id: `menu-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  items.push(newItem);
  await saveData(STORAGE_KEYS.MENU_ITEMS, items);
  return newItem;
}

export async function updateMenuItem(id: string, updates: Partial<MenuItem>): Promise<MenuItem | null> {
  const items = await getMenuItems();
  const index = items.findIndex(item => item.id === id);
  if (index === -1) return null;
  
  items[index] = { ...items[index], ...updates };
  await saveData(STORAGE_KEYS.MENU_ITEMS, items);
  return items[index];
}

export async function deleteMenuItem(id: string): Promise<boolean> {
  const items = await getMenuItems();
  const filtered = items.filter(item => item.id !== id);
  if (filtered.length === items.length) return false;
  
  await saveData(STORAGE_KEYS.MENU_ITEMS, filtered);
  return true;
}

export async function searchMenuItems(query: string): Promise<MenuItem[]> {
  const items = await getMenuItems();
  const lowerQuery = query.toLowerCase();
  return items.filter(item =>
    item.name.toLowerCase().includes(lowerQuery) ||
    item.description.toLowerCase().includes(lowerQuery) ||
    item.categoryName.toLowerCase().includes(lowerQuery)
  );
}
