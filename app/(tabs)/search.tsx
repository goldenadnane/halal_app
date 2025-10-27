import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Filter } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { getRestaurants } from '../../src/api/restaurants';
import { searchMenuItems } from '../../src/api/menu';
import { Restaurant, MenuItem, FilterState } from '../../src/utils/types';
import { COLORS, CUISINE_TYPES, DIETARY_PREFERENCES, PRICE_RANGES, SORT_OPTIONS } from '../../src/utils/constants';
import { filterRestaurants } from '../../src/utils/filters';
import { RestaurantCard } from '../../src/components/RestaurantCard';
import { FilterChip } from '../../src/components/FilterChip';

export default function SearchScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const [filters, setFilters] = useState<FilterState>({
    categories: [],
    dietaryPreferences: [],
    priceRange: [],
    sortBy: 'relevance',
    searchQuery: '',
  });

  useEffect(() => {
    loadRestaurants();
  }, []);

  const loadRestaurants = async () => {
    try {
      setIsLoading(true);
      const data = await getRestaurants();
      setRestaurants(data);
    } catch (error) {
      console.error('Error loading restaurants:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = () => {
    setFilters(prev => ({ ...prev, searchQuery }));
  };

  const toggleFilter = (type: keyof FilterState, value: string) => {
    setFilters(prev => {
      const current = prev[type];
      if (Array.isArray(current)) {
        const updated = current.includes(value)
          ? current.filter(v => v !== value)
          : [...current, value];
        return { ...prev, [type]: updated };
      }
      return prev;
    });
  };

  const filteredResults = filterRestaurants(restaurants, filters);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search restaurants or dishes..."
          placeholderTextColor={COLORS.textMuted}
          returnKeyType="search"
          onSubmitEditing={handleSearch}
        />
      </View>

      <TouchableOpacity
        style={styles.filterButton}
        onPress={() => setShowFilters(!showFilters)}
        activeOpacity={0.8}
      >
        <Filter size={20} color={COLORS.white} />
        <Text style={styles.filterButtonText}>Filters</Text>
      </TouchableOpacity>

      {showFilters && (
        <ScrollView style={styles.filtersPanel} nestedScrollEnabled>
          <View style={styles.filterSection}>
            <Text style={styles.filterTitle}>Categories</Text>
            <View style={styles.filterChips}>
              {CUISINE_TYPES.slice(0, 6).map(cuisine => (
                <FilterChip
                  key={cuisine}
                  label={cuisine}
                  selected={filters.categories.includes(cuisine)}
                  onPress={() => toggleFilter('categories', cuisine)}
                />
              ))}
            </View>
          </View>

          <View style={styles.filterSection}>
            <Text style={styles.filterTitle}>Dietary Preferences</Text>
            <View style={styles.filterChips}>
              {DIETARY_PREFERENCES.map(pref => (
                <FilterChip
                  key={pref}
                  label={pref}
                  selected={filters.dietaryPreferences.includes(pref)}
                  onPress={() => toggleFilter('dietaryPreferences', pref)}
                />
              ))}
            </View>
          </View>

          <View style={styles.filterSection}>
            <Text style={styles.filterTitle}>Price Range</Text>
            <View style={styles.filterChips}>
              {PRICE_RANGES.map(range => (
                <FilterChip
                  key={range.id}
                  label={range.label}
                  selected={filters.priceRange.includes(range.id)}
                  onPress={() => toggleFilter('priceRange', range.id)}
                />
              ))}
            </View>
          </View>

          <View style={styles.filterSection}>
            <Text style={styles.filterTitle}>Sort By</Text>
            <View style={styles.filterChips}>
              {SORT_OPTIONS.map(option => (
                <FilterChip
                  key={option.id}
                  label={option.label}
                  selected={filters.sortBy === option.id}
                  onPress={() => setFilters(prev => ({ ...prev, sortBy: option.id as FilterState['sortBy'] }))}
                />
              ))}
            </View>
          </View>
        </ScrollView>
      )}

      <ScrollView style={styles.results}>
        <Text style={styles.resultsCount}>{filteredResults.length} restaurants found</Text>
        {isLoading ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={styles.loader} />
        ) : (
          <View style={styles.restaurantList}>
            {filteredResults.map(restaurant => (
              <RestaurantCard
                key={restaurant.id}
                restaurant={restaurant}
                onPress={() => router.push(`/restaurant/${restaurant.id}` as any)}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  searchContainer: {
    padding: 16,
  },
  searchInput: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterButton: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 16,
  },
  filterButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700' as const,
  },
  filtersPanel: {
    maxHeight: 300,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  filterSection: {
    marginBottom: 20,
  },
  filterTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: COLORS.text,
    marginBottom: 12,
  },
  filterChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  results: {
    flex: 1,
  },
  resultsCount: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: COLORS.text,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  restaurantList: {
    paddingHorizontal: 16,
  },
  loader: {
    marginVertical: 32,
  },
});
