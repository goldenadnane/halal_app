import { Restaurant, MenuItem, FilterState } from './types';
import { PRICE_RANGES } from './constants';

export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c;
  return Math.round(d * 10) / 10;
}

function deg2rad(deg: number): number {
  return deg * (Math.PI / 180);
}

export function filterRestaurants(
  restaurants: Restaurant[],
  filters: FilterState,
  userLat?: number,
  userLon?: number
): Restaurant[] {
  let filtered = [...restaurants];

  if (userLat && userLon) {
    filtered = filtered.map(r => ({
      ...r,
      distance: calculateDistance(userLat, userLon, r.latitude, r.longitude)
    }));
  }

  if (filters.searchQuery) {
    const query = filters.searchQuery.toLowerCase();
    filtered = filtered.filter(r =>
      r.name.toLowerCase().includes(query) ||
      r.description.toLowerCase().includes(query) ||
      r.cuisineTypes.some(c => c.toLowerCase().includes(query))
    );
  }

  if (filters.categories.length > 0) {
    filtered = filtered.filter(r =>
      r.cuisineTypes.some(ct =>
        filters.categories.some(fc =>
          ct.toLowerCase() === fc.toLowerCase()
        )
      )
    );
  }

  if (filters.dietaryPreferences.includes('Halal')) {
    filtered = filtered.filter(r => r.halalCertified);
  }

  if (filters.dietaryPreferences.includes('Vegetarian')) {
  }

  if (filters.priceRange.length > 0) {
    filtered = filtered.filter(r => {
      const avgPrice = r.minimumOrder;
      return filters.priceRange.some(range => {
        const priceData = PRICE_RANGES.find(p => p.id === range);
        if (!priceData) return false;
        return avgPrice >= priceData.min && avgPrice < priceData.max;
      });
    });
  }

  return sortRestaurants(filtered, filters.sortBy);
}

export function sortRestaurants(
  restaurants: Restaurant[],
  sortBy: FilterState['sortBy']
): Restaurant[] {
  const sorted = [...restaurants];

  switch (sortBy) {
    case 'rating':
      return sorted.sort((a, b) => b.rating - a.rating);
    case 'fastest':
      return sorted.sort((a, b) => {
        const aTime = parseInt(a.deliveryTime.split('-')[0]);
        const bTime = parseInt(b.deliveryTime.split('-')[0]);
        return aTime - bTime;
      });
    case 'priceLowToHigh':
      return sorted.sort((a, b) => a.deliveryFee - b.deliveryFee);
    case 'priceHighToLow':
      return sorted.sort((a, b) => b.deliveryFee - a.deliveryFee);
    case 'relevance':
    default:
      if (sorted[0]?.distance !== undefined) {
        return sorted.sort((a, b) => (a.distance || 0) - (b.distance || 0));
      }
      return sorted;
  }
}

export function searchAll(
  query: string,
  restaurants: Restaurant[],
  menuItems: MenuItem[]
): {
  restaurants: Restaurant[];
  dishes: MenuItem[];
} {
  const lowerQuery = query.toLowerCase();

  const matchedRestaurants = restaurants.filter(r =>
    r.name.toLowerCase().includes(lowerQuery) ||
    r.description.toLowerCase().includes(lowerQuery) ||
    r.cuisineTypes.some(c => c.toLowerCase().includes(lowerQuery))
  );

  const matchedDishes = menuItems.filter(item =>
    item.name.toLowerCase().includes(lowerQuery) ||
    item.description.toLowerCase().includes(lowerQuery) ||
    item.categoryName.toLowerCase().includes(lowerQuery)
  );

  return {
    restaurants: matchedRestaurants,
    dishes: matchedDishes,
  };
}
