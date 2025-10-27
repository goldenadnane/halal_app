import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Image,
  Modal,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Store,
  Search,
  Plus,
  Edit,
  Trash2,
  ShieldCheck,
  X,
  MapPin,
  Star,
  Clock,
} from 'lucide-react-native';
import { COLORS } from '../../../src/utils/constants';
import {
  getRestaurants,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant,
} from '../../../src/api/restaurants';
import { Restaurant } from '../../../src/utils/types';
import { HalalBadge } from '../../../src/components/HalalBadge';

interface RestaurantFormProps {
  visible: boolean;
  restaurant?: Restaurant | null;
  onClose: () => void;
  onSubmit: (data: Partial<Restaurant>) => void;
  isSubmitting: boolean;
}

function RestaurantForm({
  visible,
  restaurant,
  onClose,
  onSubmit,
  isSubmitting,
}: RestaurantFormProps) {
  const [formData, setFormData] = useState({
    name: restaurant?.name || '',
    description: restaurant?.description || '',
    address: restaurant?.address || '',
    cuisineTypes: restaurant?.cuisineTypes.join(', ') || '',
    deliveryFee: restaurant?.deliveryFee?.toString() || '0',
    deliveryTime: restaurant?.deliveryTime || '20-30 min',
    minimumOrder: restaurant?.minimumOrder?.toString() || '0',
    halalCertified: restaurant?.halalCertified || false,
    image: restaurant?.image || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400',
  });

  const handleSubmit = () => {
    if (!formData.name.trim() || !formData.address.trim()) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const cuisineTypes = formData.cuisineTypes
      .split(',')
      .map(c => c.trim())
      .filter(c => c.length > 0);

    onSubmit({
      name: formData.name,
      description: formData.description,
      address: formData.address,
      cuisineTypes,
      deliveryFee: parseFloat(formData.deliveryFee) || 0,
      deliveryTime: formData.deliveryTime,
      minimumOrder: parseFloat(formData.minimumOrder) || 0,
      halalCertified: formData.halalCertified,
      image: formData.image,
      isOpen: true,
      rating: restaurant?.rating || 4.5,
      reviewCount: restaurant?.reviewCount || 0,
      latitude: restaurant?.latitude || 40.7128,
      longitude: restaurant?.longitude || -74.0060,
      ownerId: restaurant?.ownerId || 'admin-created',
    });
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {restaurant ? 'Edit Restaurant' : 'Add Restaurant'}
            </Text>
            <TouchableOpacity onPress={onClose} disabled={isSubmitting}>
              <X size={24} color={COLORS.text} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.formScroll} showsVerticalScrollIndicator={false}>
            <View style={styles.formGroup}>
              <Text style={styles.label}>Restaurant Name *</Text>
              <TextInput
                style={styles.input}
                value={formData.name}
                onChangeText={text => setFormData(prev => ({ ...prev, name: text }))}
                placeholder="Enter restaurant name"
                editable={!isSubmitting}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.description}
                onChangeText={text => setFormData(prev => ({ ...prev, description: text }))}
                placeholder="Enter description"
                multiline
                numberOfLines={3}
                editable={!isSubmitting}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Address *</Text>
              <TextInput
                style={styles.input}
                value={formData.address}
                onChangeText={text => setFormData(prev => ({ ...prev, address: text }))}
                placeholder="Enter full address"
                editable={!isSubmitting}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Cuisine Types (comma-separated)</Text>
              <TextInput
                style={styles.input}
                value={formData.cuisineTypes}
                onChangeText={text => setFormData(prev => ({ ...prev, cuisineTypes: text }))}
                placeholder="e.g. Italian, Pizza, Pasta"
                editable={!isSubmitting}
              />
            </View>

            <View style={styles.formRow}>
              <View style={[styles.formGroup, styles.formHalf]}>
                <Text style={styles.label}>Delivery Fee ($)</Text>
                <TextInput
                  style={styles.input}
                  value={formData.deliveryFee}
                  onChangeText={text => setFormData(prev => ({ ...prev, deliveryFee: text }))}
                  placeholder="0.00"
                  keyboardType="decimal-pad"
                  editable={!isSubmitting}
                />
              </View>

              <View style={[styles.formGroup, styles.formHalf]}>
                <Text style={styles.label}>Delivery Time</Text>
                <TextInput
                  style={styles.input}
                  value={formData.deliveryTime}
                  onChangeText={text => setFormData(prev => ({ ...prev, deliveryTime: text }))}
                  placeholder="20-30 min"
                  editable={!isSubmitting}
                />
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Minimum Order ($)</Text>
              <TextInput
                style={styles.input}
                value={formData.minimumOrder}
                onChangeText={text => setFormData(prev => ({ ...prev, minimumOrder: text }))}
                placeholder="0.00"
                keyboardType="decimal-pad"
                editable={!isSubmitting}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Image URL</Text>
              <TextInput
                style={styles.input}
                value={formData.image}
                onChangeText={text => setFormData(prev => ({ ...prev, image: text }))}
                placeholder="https://..."
                editable={!isSubmitting}
              />
            </View>

            <TouchableOpacity
              style={styles.checkboxRow}
              onPress={() =>
                setFormData(prev => ({ ...prev, halalCertified: !prev.halalCertified }))
              }
              disabled={isSubmitting}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.checkbox,
                  formData.halalCertified && styles.checkboxChecked,
                ]}
              >
                {formData.halalCertified && <ShieldCheck size={16} color={COLORS.white} />}
              </View>
              <Text style={styles.checkboxLabel}>Halal Certified</Text>
            </TouchableOpacity>
          </ScrollView>

          <View style={styles.modalActions}>
            <TouchableOpacity
              style={[styles.button, styles.buttonSecondary]}
              onPress={onClose}
              disabled={isSubmitting}
              activeOpacity={0.7}
            >
              <Text style={styles.buttonSecondaryText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.button,
                styles.buttonPrimary,
                isSubmitting && styles.buttonDisabled,
              ]}
              onPress={handleSubmit}
              disabled={isSubmitting}
              activeOpacity={0.7}
            >
              <Text style={styles.buttonPrimaryText}>
                {isSubmitting ? 'Saving...' : 'Save'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export default function AdminRestaurantsScreen() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [isFormVisible, setIsFormVisible] = useState(false);

  const restaurantsQuery = useQuery({
    queryKey: ['restaurants'],
    queryFn: getRestaurants,
  });

  const createMutation = useMutation({
    mutationFn: createRestaurant,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['restaurants'] });
      setIsFormVisible(false);
      setSelectedRestaurant(null);
      Alert.alert('Success', 'Restaurant created successfully');
    },
    onError: () => {
      Alert.alert('Error', 'Failed to create restaurant');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Restaurant> }) =>
      updateRestaurant(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['restaurants'] });
      setIsFormVisible(false);
      setSelectedRestaurant(null);
      Alert.alert('Success', 'Restaurant updated successfully');
    },
    onError: () => {
      Alert.alert('Error', 'Failed to update restaurant');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteRestaurant,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['restaurants'] });
      Alert.alert('Success', 'Restaurant deleted successfully');
    },
    onError: () => {
      Alert.alert('Error', 'Failed to delete restaurant');
    },
  });

  const restaurants = restaurantsQuery.data || [];
  const filteredRestaurants = restaurants.filter(r =>
    r.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddNew = () => {
    setSelectedRestaurant(null);
    setIsFormVisible(true);
  };

  const handleEdit = (restaurant: Restaurant) => {
    setSelectedRestaurant(restaurant);
    setIsFormVisible(true);
  };

  const handleDelete = (restaurant: Restaurant) => {
    Alert.alert(
      'Delete Restaurant',
      `Are you sure you want to delete "${restaurant.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(restaurant.id),
        },
      ]
    );
  };

  const handleSubmit = (data: Partial<Restaurant>) => {
    if (selectedRestaurant) {
      updateMutation.mutate({ id: selectedRestaurant.id, data });
    } else {
      createMutation.mutate(data as Omit<Restaurant, 'id' | 'createdAt'>);
    }
  };

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Manage Restaurants</Text>
        <TouchableOpacity style={styles.addButton} onPress={handleAddNew} activeOpacity={0.7}>
          <Plus size={20} color={COLORS.white} />
          <Text style={styles.addButtonText}>Add New</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <Search size={20} color={COLORS.gray} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search restaurants..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={restaurantsQuery.isRefetching}
            onRefresh={() => restaurantsQuery.refetch()}
          />
        }
      >
        <Text style={styles.resultCount}>
          {filteredRestaurants.length} restaurant{filteredRestaurants.length !== 1 ? 's' : ''}
        </Text>

        {filteredRestaurants.map(restaurant => (
          <View key={restaurant.id} style={styles.restaurantCard}>
            <Image source={{ uri: restaurant.image }} style={styles.restaurantImage} />
            <View style={styles.restaurantContent}>
              <View style={styles.restaurantHeader}>
                <View style={styles.restaurantInfo}>
                  <Text style={styles.restaurantName}>{restaurant.name}</Text>
                  {restaurant.halalCertified && <HalalBadge />}
                </View>
                <View style={styles.restaurantActions}>
                  <TouchableOpacity
                    style={styles.iconButton}
                    onPress={() => handleEdit(restaurant)}
                    activeOpacity={0.7}
                  >
                    <Edit size={18} color={COLORS.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.iconButton}
                    onPress={() => handleDelete(restaurant)}
                    activeOpacity={0.7}
                  >
                    <Trash2 size={18} color={COLORS.danger} />
                  </TouchableOpacity>
                </View>
              </View>

              <Text style={styles.restaurantDescription} numberOfLines={2}>
                {restaurant.description}
              </Text>

              <View style={styles.restaurantTags}>
                {restaurant.cuisineTypes.slice(0, 3).map(cuisine => (
                  <View key={cuisine} style={styles.tag}>
                    <Text style={styles.tagText}>{cuisine}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.restaurantMeta}>
                <View style={styles.metaItem}>
                  <Star size={14} color={COLORS.rating} fill={COLORS.rating} />
                  <Text style={styles.metaText}>{restaurant.rating}</Text>
                </View>
                <View style={styles.metaItem}>
                  <Clock size={14} color={COLORS.gray} />
                  <Text style={styles.metaText}>{restaurant.deliveryTime}</Text>
                </View>
                <View style={styles.metaItem}>
                  <Store size={14} color={COLORS.gray} />
                  <Text style={styles.metaText}>${restaurant.deliveryFee}</Text>
                </View>
                <View style={styles.metaItem}>
                  <MapPin size={14} color={COLORS.gray} />
                  <Text style={styles.metaText} numberOfLines={1}>
                    {restaurant.address}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

      <RestaurantForm
        visible={isFormVisible}
        restaurant={selectedRestaurant}
        onClose={() => {
          setIsFormVisible(false);
          setSelectedRestaurant(null);
        }}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: COLORS.text,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  addButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600' as const,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    marginHorizontal: 16,
    marginVertical: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: COLORS.text,
  },
  content: {
    flex: 1,
  },
  resultCount: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 14,
    color: COLORS.textLight,
  },
  restaurantCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  restaurantImage: {
    width: '100%',
    height: 150,
    backgroundColor: COLORS.lightGray,
  },
  restaurantContent: {
    padding: 16,
  },
  restaurantHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  restaurantInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  restaurantName: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: COLORS.text,
  },
  restaurantActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconButton: {
    padding: 8,
  },
  restaurantDescription: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 12,
    lineHeight: 20,
  },
  restaurantTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  tag: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagText: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600' as const,
  },
  restaurantMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 13,
    color: COLORS.textLight,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    paddingTop: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700' as const,
    color: COLORS.text,
  },
  formScroll: {
    maxHeight: 500,
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  formGroup: {
    marginBottom: 20,
  },
  formRow: {
    flexDirection: 'row',
    gap: 12,
  },
  formHalf: {
    flex: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: COLORS.text,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: COLORS.text,
    backgroundColor: COLORS.white,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  checkboxChecked: {
    backgroundColor: COLORS.primary,
  },
  checkboxLabel: {
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '600' as const,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    padding: 24,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonPrimary: {
    backgroundColor: COLORS.primary,
  },
  buttonSecondary: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonPrimaryText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700' as const,
  },
  buttonSecondaryText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '600' as const,
  },
});
