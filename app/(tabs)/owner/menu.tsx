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
  UtensilsCrossed,
  Search,
  Plus,
  Edit,
  Trash2,
  X,
  DollarSign,
} from 'lucide-react-native';
import { COLORS } from '../../../src/utils/constants';
import {
  getMenuItemsByRestaurant,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
} from '../../../src/api/menu';
import { getRestaurantsByOwner } from '../../../src/api/restaurants';
import { useAuthStore } from '../../../src/store/authStore';
import { MenuItem } from '../../../src/utils/types';

interface MenuItemFormProps {
  visible: boolean;
  menuItem?: MenuItem | null;
  restaurantId: string;
  onClose: () => void;
  onSubmit: (data: Partial<MenuItem>) => void;
  isSubmitting: boolean;
}

function MenuItemForm({
  visible,
  menuItem,
  restaurantId,
  onClose,
  onSubmit,
  isSubmitting,
}: MenuItemFormProps) {
  const [formData, setFormData] = useState({
    name: menuItem?.name || '',
    description: menuItem?.description || '',
    categoryName: menuItem?.categoryName || 'Main Course',
    price: menuItem?.price?.toString() || '',
    image: menuItem?.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400',
    isPopular: menuItem?.isPopular || false,
    isAvailable: menuItem?.isAvailable ?? true,
    hasPromo: menuItem?.hasPromo || false,
    promoLabel: menuItem?.promoLabel || '',
    discountedPrice: menuItem?.discountedPrice?.toString() || '',
  });

  const handleSubmit = () => {
    if (!formData.name.trim() || !formData.price) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    onSubmit({
      name: formData.name,
      description: formData.description,
      categoryName: formData.categoryName,
      price: parseFloat(formData.price) || 0,
      image: formData.image,
      isPopular: formData.isPopular,
      isAvailable: formData.isAvailable,
      hasPromo: formData.hasPromo,
      promoLabel: formData.promoLabel || undefined,
      discountedPrice: formData.discountedPrice
        ? parseFloat(formData.discountedPrice)
        : undefined,
      restaurantId,
      categoryId: menuItem?.categoryId || `cat-${Date.now()}`,
      tags: menuItem?.tags || [],
    });
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {menuItem ? 'Edit Menu Item' : 'Add Menu Item'}
            </Text>
            <TouchableOpacity onPress={onClose} disabled={isSubmitting}>
              <X size={24} color={COLORS.text} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.formScroll} showsVerticalScrollIndicator={false}>
            <View style={styles.formGroup}>
              <Text style={styles.label}>Item Name *</Text>
              <TextInput
                style={styles.input}
                value={formData.name}
                onChangeText={text => setFormData(prev => ({ ...prev, name: text }))}
                placeholder="Enter item name"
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
              <Text style={styles.label}>Category</Text>
              <TextInput
                style={styles.input}
                value={formData.categoryName}
                onChangeText={text => setFormData(prev => ({ ...prev, categoryName: text }))}
                placeholder="e.g. Appetizers, Main Course, Desserts"
                editable={!isSubmitting}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Price ($) *</Text>
              <TextInput
                style={styles.input}
                value={formData.price}
                onChangeText={text => setFormData(prev => ({ ...prev, price: text }))}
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
                setFormData(prev => ({ ...prev, isPopular: !prev.isPopular }))
              }
              disabled={isSubmitting}
              activeOpacity={0.7}
            >
              <View
                style={[styles.checkbox, formData.isPopular && styles.checkboxChecked]}
              >
                {formData.isPopular && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.checkboxLabel}>Mark as Popular</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.checkboxRow}
              onPress={() =>
                setFormData(prev => ({ ...prev, isAvailable: !prev.isAvailable }))
              }
              disabled={isSubmitting}
              activeOpacity={0.7}
            >
              <View
                style={[styles.checkbox, formData.isAvailable && styles.checkboxChecked]}
              >
                {formData.isAvailable && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.checkboxLabel}>Available</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.checkboxRow}
              onPress={() =>
                setFormData(prev => ({ ...prev, hasPromo: !prev.hasPromo }))
              }
              disabled={isSubmitting}
              activeOpacity={0.7}
            >
              <View
                style={[styles.checkbox, formData.hasPromo && styles.checkboxChecked]}
              >
                {formData.hasPromo && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.checkboxLabel}>Has Promotion</Text>
            </TouchableOpacity>

            {formData.hasPromo && (
              <>
                <View style={styles.formGroup}>
                  <Text style={styles.label}>Promo Label</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.promoLabel}
                    onChangeText={text =>
                      setFormData(prev => ({ ...prev, promoLabel: text }))
                    }
                    placeholder="e.g. 20% OFF"
                    editable={!isSubmitting}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Discounted Price ($)</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.discountedPrice}
                    onChangeText={text =>
                      setFormData(prev => ({ ...prev, discountedPrice: text }))
                    }
                    placeholder="0.00"
                    keyboardType="decimal-pad"
                    editable={!isSubmitting}
                  />
                </View>
              </>
            )}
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

export default function OwnerMenuScreen() {
  const queryClient = useQueryClient();
  const user = useAuthStore(state => state.user);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMenuItem, setSelectedMenuItem] = useState<MenuItem | null>(null);
  const [isFormVisible, setIsFormVisible] = useState(false);

  const restaurantsQuery = useQuery({
    queryKey: ['restaurants', 'owner', user?.id || ''],
    queryFn: () => getRestaurantsByOwner(user?.id || ''),
    enabled: !!user?.id,
  });

  const menuQuery = useQuery({
    queryKey: ['menu', 'restaurant'],
    queryFn: async () => {
      const restaurants = await getRestaurantsByOwner(user?.id || '');
      if (restaurants.length > 0) {
        return getMenuItemsByRestaurant(restaurants[0].id);
      }
      return [];
    },
    enabled: !!user?.id,
  });

  const createMutation = useMutation({
    mutationFn: createMenuItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menu'] });
      setIsFormVisible(false);
      setSelectedMenuItem(null);
      Alert.alert('Success', 'Menu item created successfully');
    },
    onError: () => {
      Alert.alert('Error', 'Failed to create menu item');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<MenuItem> }) =>
      updateMenuItem(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menu'] });
      setIsFormVisible(false);
      setSelectedMenuItem(null);
      Alert.alert('Success', 'Menu item updated successfully');
    },
    onError: () => {
      Alert.alert('Error', 'Failed to update menu item');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteMenuItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['menu'] });
      Alert.alert('Success', 'Menu item deleted successfully');
    },
    onError: () => {
      Alert.alert('Error', 'Failed to delete menu item');
    },
  });

  const restaurants = restaurantsQuery.data || [];
  const myRestaurant = restaurants[0];
  const menuItems = menuQuery.data || [];
  const filteredMenuItems = menuItems.filter(item =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddNew = () => {
    setSelectedMenuItem(null);
    setIsFormVisible(true);
  };

  const handleEdit = (item: MenuItem) => {
    setSelectedMenuItem(item);
    setIsFormVisible(true);
  };

  const handleDelete = (item: MenuItem) => {
    Alert.alert(
      'Delete Menu Item',
      `Are you sure you want to delete "${item.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(item.id),
        },
      ]
    );
  };

  const handleSubmit = (data: Partial<MenuItem>) => {
    if (selectedMenuItem) {
      updateMutation.mutate({ id: selectedMenuItem.id, data });
    } else {
      createMutation.mutate(data as Omit<MenuItem, 'id' | 'createdAt'>);
    }
  };

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const groupedByCategory = filteredMenuItems.reduce((acc, item) => {
    if (!acc[item.categoryName]) {
      acc[item.categoryName] = [];
    }
    acc[item.categoryName].push(item);
    return acc;
  }, {} as Record<string, MenuItem[]>);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Menu Management</Text>
          {myRestaurant && (
            <Text style={styles.headerSubtitle}>{myRestaurant.name}</Text>
          )}
        </View>
        <TouchableOpacity style={styles.addButton} onPress={handleAddNew} activeOpacity={0.7}>
          <Plus size={20} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <Search size={20} color={COLORS.gray} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search menu items..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={menuQuery.isRefetching}
            onRefresh={() => menuQuery.refetch()}
          />
        }
      >
        <Text style={styles.resultCount}>
          {filteredMenuItems.length} item{filteredMenuItems.length !== 1 ? 's' : ''}
        </Text>

        {Object.entries(groupedByCategory).map(([category, items]) => (
          <View key={category} style={styles.categorySection}>
            <Text style={styles.categoryTitle}>{category}</Text>
            {items.map(item => (
              <View key={item.id} style={styles.menuItemCard}>
                <Image source={{ uri: item.image }} style={styles.menuItemImage} />
                <View style={styles.menuItemContent}>
                  <View style={styles.menuItemHeader}>
                    <View style={styles.menuItemInfo}>
                      <Text style={styles.menuItemName}>{item.name}</Text>
                      <View style={styles.menuItemTags}>
                        {item.isPopular && (
                          <View style={styles.tag}>
                            <Text style={styles.tagText}>Popular</Text>
                          </View>
                        )}
                        {item.hasPromo && (
                          <View style={[styles.tag, { backgroundColor: COLORS.danger + '20' }]}>
                            <Text style={[styles.tagText, { color: COLORS.danger }]}>
                              {item.promoLabel}
                            </Text>
                          </View>
                        )}
                        {!item.isAvailable && (
                          <View style={[styles.tag, { backgroundColor: COLORS.gray + '20' }]}>
                            <Text style={[styles.tagText, { color: COLORS.gray }]}>
                              Unavailable
                            </Text>
                          </View>
                        )}
                      </View>
                    </View>
                    <View style={styles.menuItemActions}>
                      <TouchableOpacity
                        style={styles.iconButton}
                        onPress={() => handleEdit(item)}
                        activeOpacity={0.7}
                      >
                        <Edit size={18} color={COLORS.primary} />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.iconButton}
                        onPress={() => handleDelete(item)}
                        activeOpacity={0.7}
                      >
                        <Trash2 size={18} color={COLORS.danger} />
                      </TouchableOpacity>
                    </View>
                  </View>

                  <Text style={styles.menuItemDescription} numberOfLines={2}>
                    {item.description}
                  </Text>

                  <View style={styles.menuItemFooter}>
                    <View style={styles.priceContainer}>
                      {item.hasPromo && item.discountedPrice ? (
                        <>
                          <Text style={styles.priceOriginal}>${item.price.toFixed(2)}</Text>
                          <Text style={styles.price}>${item.discountedPrice.toFixed(2)}</Text>
                        </>
                      ) : (
                        <Text style={styles.price}>${item.price.toFixed(2)}</Text>
                      )}
                    </View>
                  </View>
                </View>
              </View>
            ))}
          </View>
        ))}

        {filteredMenuItems.length === 0 && (
          <View style={styles.emptyState}>
            <UtensilsCrossed size={64} color={COLORS.lightGray} />
            <Text style={styles.emptyText}>No menu items found</Text>
            <TouchableOpacity style={styles.emptyButton} onPress={handleAddNew} activeOpacity={0.7}>
              <Text style={styles.emptyButtonText}>Add Your First Item</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {myRestaurant && (
        <MenuItemForm
          visible={isFormVisible}
          menuItem={selectedMenuItem}
          restaurantId={myRestaurant.id}
          onClose={() => {
            setIsFormVisible(false);
            setSelectedMenuItem(null);
          }}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
        />
      )}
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
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.textLight,
    marginTop: 4,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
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
  categorySection: {
    marginBottom: 24,
  },
  categoryTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: COLORS.text,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  menuItemCard: {
    flexDirection: 'row',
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
  menuItemImage: {
    width: 100,
    height: 100,
    backgroundColor: COLORS.lightGray,
  },
  menuItemContent: {
    flex: 1,
    padding: 12,
  },
  menuItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  menuItemInfo: {
    flex: 1,
  },
  menuItemName: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: COLORS.text,
    marginBottom: 4,
  },
  menuItemTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tag: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  tagText: {
    fontSize: 10,
    color: COLORS.primary,
    fontWeight: '600' as const,
  },
  menuItemActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconButton: {
    padding: 4,
  },
  menuItemDescription: {
    fontSize: 13,
    color: COLORS.textLight,
    marginBottom: 8,
    lineHeight: 18,
  },
  menuItemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  price: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: COLORS.primary,
  },
  priceOriginal: {
    fontSize: 14,
    color: COLORS.textLight,
    textDecorationLine: 'line-through' as const,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 64,
    paddingHorizontal: 32,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textLight,
    marginTop: 16,
    marginBottom: 24,
  },
  emptyButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600' as const,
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
    marginBottom: 16,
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
  checkmark: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700' as const,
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
