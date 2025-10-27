import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MapPin, Search, ShoppingCart } from 'lucide-react-native';
import { useAuthStore } from '../../src/store/authStore';
import { useCartStore } from '../../src/store/cartStore';
import { getRestaurants } from '../../src/api/restaurants';
import { getPopularMenuItems } from '../../src/api/menu';
import { Restaurant, MenuItem } from '../../src/utils/types';
import { COLORS, DEFAULT_USER_LOCATION } from '../../src/utils/constants';
import { RestaurantCard } from '../../src/components/RestaurantCard';
import { DishCard } from '../../src/components/DishCard';
import { FilterChip } from '../../src/components/FilterChip';
import { calculateDistance } from '../../src/utils/filters';

export default function HomeScreen() {
  const router = useRouter();
  const user = useAuthStore(state => state.user);
  const itemCount = useCartStore(state => state.getItemCount());

  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [popularDishes, setPopularDishes] = useState<MenuItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedFilter, setSelectedFilter] = useState<'delivery' | 'rating' | null>('delivery');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [allRestaurants, dishes] = await Promise.all([
        getRestaurants(),
        getPopularMenuItems(5),
      ]);

      const restaurantsWithDistance = allRestaurants.map(r => ({
        ...r,
        distance: calculateDistance(
          DEFAULT_USER_LOCATION.latitude,
          DEFAULT_USER_LOCATION.longitude,
          r.latitude,
          r.longitude
        ),
      }));

      const sorted = restaurantsWithDistance.sort((a, b) => (a.distance || 0) - (b.distance || 0));
      setRestaurants(sorted);
      setPopularDishes(dishes);
    } catch (error) {
      console.error('Error loading home data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredRestaurants = restaurants.filter(r => {
    if (selectedFilter === 'delivery') return r.isOpen;
    if (selectedFilter === 'rating') return r.rating >= 4.5;
    return true;
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.location}>
            <MapPin size={20} color={COLORS.primary} />
            <Text style={styles.locationText} numberOfLines={1}>
              {user?.address || DEFAULT_USER_LOCATION.address}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.cartButton}
            onPress={() => router.push('/cart' as any)}
            activeOpacity={0.7}
          >
            <ShoppingCart size={24} color={COLORS.text} />
            {itemCount > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{itemCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.searchBar}
          onPress={() => router.push('/search' as any)}
          activeOpacity={0.7}
        >
          <Search size={20} color={COLORS.textLight} />
          <Text style={styles.searchPlaceholder}>Search for a dish or restaurant...</Text>
        </TouchableOpacity>

        <View style={styles.filters}>
          <FilterChip
            label="Delivery"
            selected={selectedFilter === 'delivery'}
            onPress={() => setSelectedFilter(selectedFilter === 'delivery' ? null : 'delivery')}
          />
          <FilterChip
            label="Rating"
            selected={selectedFilter === 'rating'}
            onPress={() => setSelectedFilter(selectedFilter === 'rating' ? null : 'rating')}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Popular Dishes</Text>
          {isLoading ? (
            <ActivityIndicator size="large" color={COLORS.primary} style={styles.loader} />
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
            >
              {popularDishes.map(dish => (
                <DishCard
                  key={dish.id}
                  dish={dish}
                  horizontal
                  onPress={() => router.push(`/restaurant/${dish.restaurantId}` as any)}
                />
              ))}
            </ScrollView>
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Restaurants</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/search')}>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>
          {isLoading ? (
            <ActivityIndicator size="large" color={COLORS.primary} style={styles.loader} />
          ) : (
            <View style={styles.restaurantList}>
              {filteredRestaurants.slice(0, 10).map(restaurant => (
                <RestaurantCard
                  key={restaurant.id}
                  restaurant={restaurant}
                  onPress={() => router.push(`/restaurant/${restaurant.id}` as any)}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  location: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  locationText: {
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '600' as const,
    flex: 1,
  },
  cartButton: {
    position: 'relative',
    padding: 8,
  },
  cartBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  cartBadgeText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700' as const,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    marginHorizontal: 20,
    marginVertical: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  searchPlaceholder: {
    fontSize: 16,
    color: COLORS.textLight,
  },
  filters: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  section: {
    marginTop: 24,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700' as const,
    color: COLORS.text,
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  seeAll: {
    fontSize: 16,
    color: COLORS.primary,
    fontWeight: '600' as const,
  },
  horizontalList: {
    paddingHorizontal: 20,
  },
  restaurantList: {
    paddingHorizontal: 20,
  },
  loader: {
    marginVertical: 32,
  },
});
