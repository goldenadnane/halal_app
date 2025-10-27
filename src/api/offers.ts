import { Offer } from '../utils/types';
import { loadData, saveData, STORAGE_KEYS } from './storage';
import { INITIAL_OFFERS } from '../mock/data';

export async function getOffers(): Promise<Offer[]> {
  return loadData<Offer[]>(STORAGE_KEYS.OFFERS, INITIAL_OFFERS);
}

export async function getOfferById(id: string): Promise<Offer | null> {
  const offers = await getOffers();
  return offers.find(o => o.id === id) || null;
}

export async function getOffersByRestaurant(restaurantId: string): Promise<Offer[]> {
  const offers = await getOffers();
  return offers.filter(o => o.restaurantId === restaurantId);
}

export async function getActiveOffers(restaurantId?: string): Promise<Offer[]> {
  const offers = await getOffers();
  const now = new Date();
  return offers.filter(o => {
    const isActive = o.isActive && 
      new Date(o.startDate) <= now && 
      new Date(o.endDate) >= now;
    return restaurantId ? isActive && o.restaurantId === restaurantId : isActive;
  });
}

export async function createOffer(data: Omit<Offer, 'id' | 'createdAt'>): Promise<Offer> {
  const offers = await getOffers();
  const newOffer: Offer = {
    ...data,
    id: `offer-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  offers.push(newOffer);
  await saveData(STORAGE_KEYS.OFFERS, offers);
  return newOffer;
}

export async function updateOffer(id: string, updates: Partial<Offer>): Promise<Offer | null> {
  const offers = await getOffers();
  const index = offers.findIndex(o => o.id === id);
  if (index === -1) return null;
  
  offers[index] = { ...offers[index], ...updates };
  await saveData(STORAGE_KEYS.OFFERS, offers);
  return offers[index];
}

export async function deleteOffer(id: string): Promise<boolean> {
  const offers = await getOffers();
  const filtered = offers.filter(o => o.id !== id);
  if (filtered.length === offers.length) return false;
  
  await saveData(STORAGE_KEYS.OFFERS, filtered);
  return true;
}

export async function validateOfferCode(code: string, restaurantId: string): Promise<Offer | null> {
  const offers = await getActiveOffers(restaurantId);
  return offers.find(o => o.code?.toUpperCase() === code.toUpperCase()) || null;
}
