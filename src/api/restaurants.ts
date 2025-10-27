import { Restaurant } from '../utils/types';
import { loadData, saveData, STORAGE_KEYS } from './storage';
import { INITIAL_RESTAURANTS } from '../mock/data';

export async function getRestaurants(): Promise<Restaurant[]> {
  return loadData<Restaurant[]>(STORAGE_KEYS.RESTAURANTS, INITIAL_RESTAURANTS);
}

export async function getRestaurantById(id: string): Promise<Restaurant | null> {
  const restaurants = await getRestaurants();
  return restaurants.find(r => r.id === id) || null;
}

export async function getRestaurantsByOwner(ownerId: string): Promise<Restaurant[]> {
  const restaurants = await getRestaurants();
  return restaurants.filter(r => r.ownerId === ownerId);
}

export async function createRestaurant(data: Omit<Restaurant, 'id' | 'createdAt'>): Promise<Restaurant> {
  const restaurants = await getRestaurants();
  const newRestaurant: Restaurant = {
    ...data,
    id: `rest-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  restaurants.push(newRestaurant);
  await saveData(STORAGE_KEYS.RESTAURANTS, restaurants);
  return newRestaurant;
}

export async function updateRestaurant(id: string, updates: Partial<Restaurant>): Promise<Restaurant | null> {
  const restaurants = await getRestaurants();
  const index = restaurants.findIndex(r => r.id === id);
  if (index === -1) return null;
  
  restaurants[index] = { ...restaurants[index], ...updates };
  await saveData(STORAGE_KEYS.RESTAURANTS, restaurants);
  return restaurants[index];
}

export async function deleteRestaurant(id: string): Promise<boolean> {
  const restaurants = await getRestaurants();
  const filtered = restaurants.filter(r => r.id !== id);
  if (filtered.length === restaurants.length) return false;
  
  await saveData(STORAGE_KEYS.RESTAURANTS, filtered);
  return true;
}

export async function searchRestaurants(query: string): Promise<Restaurant[]> {
  const restaurants = await getRestaurants();
  const lowerQuery = query.toLowerCase();
  return restaurants.filter(r =>
    r.name.toLowerCase().includes(lowerQuery) ||
    r.description.toLowerCase().includes(lowerQuery) ||
    r.cuisineTypes.some(c => c.toLowerCase().includes(lowerQuery))
  );
}
