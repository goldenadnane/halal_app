import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  Modal,
} from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Clock, DollarSign, Star, X, Plus, Minus } from 'lucide-react-native';
import { getRestaurantById } from '../../src/api/restaurants';
import { getMenuItemsByRestaurant } from '../../src/api/menu';
import { useCartStore } from '../../src/store/cartStore';
import { Restaurant, MenuItem, MenuItemOption } from '../../src/utils/types';
import { COLORS } from '../../src/utils/constants';
import { HalalBadge } from '../../src/components/HalalBadge';

export default function RestaurantDetailScreen() {
  const { id } = useLocalSearchParams();
  const addToCart = useCartStore(state => state.addItem);

  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [selectedOptions, setSelectedOptions] = useState<{
    groupId: string;
    groupName: string;
    options: MenuItemOption[];
  }[]>([]);

  useEffect(() => {
    loadRestaurantData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const loadRestaurantData = async () => {
    if (!id || typeof id !== 'string') return;
    try {
      setIsLoading(true);
      const [restaurantData, menuData] = await Promise.all([
        getRestaurantById(id),
        getMenuItemsByRestaurant(id),
      ]);
      setRestaurant(restaurantData);
      setMenuItems(menuData.filter(item => item.isAvailable));
    } catch (error) {
      console.error('Error loading restaurant data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleItemPress = (item: MenuItem) => {
    setSelectedItem(item);
    setQuantity(1);
    setSelectedOptions([]);
  };

  const closeModal = () => {
    setSelectedItem(null);
    setQuantity(1);
    setSelectedOptions([]);
  };

  const toggleOption = (groupId: string, groupName: string, option: MenuItemOption, multiSelect: boolean) => {
    setSelectedOptions(prev => {
      const existingGroup = prev.find(g => g.groupId === groupId);
      
      if (!existingGroup) {
        return [...prev, { groupId, groupName, options: [option] }];
      }
      
      const hasOption = existingGroup.options.some(o => o.id === option.id);
      
      if (multiSelect) {
        if (hasOption) {
          const updatedOptions = existingGroup.options.filter(o => o.id !== option.id);
          if (updatedOptions.length === 0) {
            return prev.filter(g => g.groupId !== groupId);
          }
          return prev.map(g =>
            g.groupId === groupId ? { ...g, options: updatedOptions } : g
          );
        } else {
          return prev.map(g =>
            g.groupId === groupId ? { ...g, options: [...g.options, option] } : g
          );
        }
      } else {
        if (hasOption) {
          return prev.filter(g => g.groupId !== groupId);
        }
        return prev.map(g =>
          g.groupId === groupId ? { ...g, options: [option] } : g
        );
      }
    });
  };

  const calculateItemTotal = () => {
    if (!selectedItem) return 0;
    const basePrice = selectedItem.discountedPrice || selectedItem.price;
    const optionsPrice = selectedOptions.reduce(
      (sum, group) => sum + group.options.reduce((s, opt) => s + opt.price, 0),
      0
    );
    return (basePrice + optionsPrice) * quantity;
  };

  const handleAddToCart = () => {
    if (!selectedItem) return;
    
    const requiredGroups = selectedItem.optionGroups?.filter(g => g.required) || [];
    const missingRequired = requiredGroups.some(
      group => !selectedOptions.find(g => g.groupId === group.id)
    );

    if (missingRequired) {
      alert('Please select all required options');
      return;
    }

    addToCart({
      menuItem: selectedItem,
      quantity,
      selectedOptions,
      notes: undefined,
      itemTotal: calculateItemTotal(),
    });

    closeModal();
    alert('Added to cart!');
  };

  const groupedMenuItems = menuItems.reduce((acc, item) => {
    if (!acc[item.categoryName]) {
      acc[item.categoryName] = [];
    }
    acc[item.categoryName].push(item);
    return acc;
  }, {} as Record<string, MenuItem[]>);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.primary} style={styles.loader} />
      </SafeAreaView>
    );
  }

  if (!restaurant) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Restaurant not found</Text>
      </SafeAreaView>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: restaurant.name }} />
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <ScrollView style={styles.scrollView}>
          {restaurant.coverImage && (
            <Image source={{ uri: restaurant.coverImage }} style={styles.coverImage} />
          )}
          
          <View style={styles.header}>
            <View style={styles.restaurantInfo}>
              <Text style={styles.restaurantName}>{restaurant.name}</Text>
              <Text style={styles.restaurantDescription}>{restaurant.description}</Text>
              <View style={styles.cuisineContainer}>
                {restaurant.cuisineTypes.map(cuisine => (
                  <View key={cuisine} style={styles.cuisineTag}>
                    <Text style={styles.cuisineText}>{cuisine}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.metaRow}>
              <View style={styles.metaItem}>
                <Star size={16} color={COLORS.warning} fill={COLORS.warning} />
                <Text style={styles.metaText}>{restaurant.rating}</Text>
              </View>
              <View style={styles.metaItem}>
                <Clock size={16} color={COLORS.textLight} />
                <Text style={styles.metaText}>{restaurant.deliveryTime}</Text>
              </View>
              <View style={styles.metaItem}>
                <DollarSign size={16} color={COLORS.textLight} />
                <Text style={styles.metaText}>${restaurant.deliveryFee.toFixed(2)}</Text>
              </View>
              {restaurant.halalCertified && <HalalBadge />}
            </View>
          </View>

          <View style={styles.menu}>
            {Object.entries(groupedMenuItems).map(([category, items]) => (
              <View key={category} style={styles.category}>
                <Text style={styles.categoryTitle}>{category}</Text>
                {items.map(item => (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.menuItem}
                    onPress={() => handleItemPress(item)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.menuItemInfo}>
                      {item.isPopular && (
                        <View style={styles.popularBadge}>
                          <Text style={styles.popularText}>Popular</Text>
                        </View>
                      )}
                      <Text style={styles.menuItemName}>{item.name}</Text>
                      <Text style={styles.menuItemDescription} numberOfLines={2}>
                        {item.description}
                      </Text>
                      <View style={styles.priceRow}>
                        {item.hasPromo && item.discountedPrice ? (
                          <>
                            <Text style={styles.originalPrice}>${item.price.toFixed(2)}</Text>
                            <Text style={styles.menuItemPrice}>
                              ${item.discountedPrice.toFixed(2)}
                            </Text>
                            {item.promoLabel && (
                              <View style={styles.promoBadge}>
                                <Text style={styles.promoText}>{item.promoLabel}</Text>
                              </View>
                            )}
                          </>
                        ) : (
                          <Text style={styles.menuItemPrice}>${item.price.toFixed(2)}</Text>
                        )}
                      </View>
                    </View>
                    {item.image && (
                      <Image source={{ uri: item.image }} style={styles.menuItemImage} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            ))}
          </View>
        </ScrollView>

        <Modal
          visible={selectedItem !== null}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={closeModal}
        >
          <SafeAreaView style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Customize</Text>
              <TouchableOpacity onPress={closeModal} style={styles.closeButton}>
                <X size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalContent}>
              {selectedItem?.image && (
                <Image source={{ uri: selectedItem.image }} style={styles.modalImage} />
              )}
              
              <View style={styles.modalInfo}>
                <Text style={styles.modalItemName}>{selectedItem?.name}</Text>
                <Text style={styles.modalItemDescription}>{selectedItem?.description}</Text>
                <Text style={styles.modalItemPrice}>
                  ${selectedItem?.discountedPrice?.toFixed(2) || selectedItem?.price.toFixed(2)}
                </Text>
              </View>

              {selectedItem?.optionGroups?.map(group => (
                <View key={group.id} style={styles.optionGroup}>
                  <View style={styles.optionGroupHeader}>
                    <Text style={styles.optionGroupName}>{group.name}</Text>
                    {group.required && <Text style={styles.requiredLabel}>Required</Text>}
                  </View>
                  {group.options.map(option => {
                    const isSelected = selectedOptions
                      .find(g => g.groupId === group.id)
                      ?.options.some(o => o.id === option.id);
                    
                    return (
                      <TouchableOpacity
                        key={option.id}
                        style={[styles.option, isSelected && styles.optionSelected]}
                        onPress={() => toggleOption(group.id, group.name, option, group.multiSelect)}
                        activeOpacity={0.7}
                      >
                        <Text style={styles.optionName}>{option.name}</Text>
                        <Text style={styles.optionPrice}>
                          {option.price > 0 ? `+$${option.price.toFixed(2)}` : 'Free'}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ))}

              <View style={styles.quantitySection}>
                <Text style={styles.quantityLabel}>Quantity</Text>
                <View style={styles.quantityControls}>
                  <TouchableOpacity
                    onPress={() => setQuantity(Math.max(1, quantity - 1))}
                    style={styles.quantityButton}
                  >
                    <Minus size={20} color={COLORS.text} />
                  </TouchableOpacity>
                  <Text style={styles.quantityValue}>{quantity}</Text>
                  <TouchableOpacity
                    onPress={() => setQuantity(quantity + 1)}
                    style={styles.quantityButton}
                  >
                    <Plus size={20} color={COLORS.text} />
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.addButton}
                onPress={handleAddToCart}
                activeOpacity={0.8}
              >
                <Text style={styles.addButtonText}>
                  Add to Cart • ${calculateItemTotal().toFixed(2)}
                </Text>
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </Modal>
      </SafeAreaView>
    </>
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
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 18,
    color: COLORS.textLight,
    textAlign: 'center',
    marginTop: 40,
  },
  coverImage: {
    width: '100%',
    height: 200,
    backgroundColor: COLORS.border,
  },
  header: {
    backgroundColor: COLORS.white,
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  restaurantInfo: {
    marginBottom: 16,
  },
  restaurantName: {
    fontSize: 28,
    fontWeight: '800' as const,
    color: COLORS.text,
    marginBottom: 8,
  },
  restaurantDescription: {
    fontSize: 16,
    color: COLORS.textLight,
    marginBottom: 12,
  },
  cuisineContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  cuisineTag: {
    backgroundColor: COLORS.background,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  cuisineText: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '500' as const,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 14,
    color: COLORS.textLight,
    fontWeight: '500' as const,
  },
  menu: {
    padding: 20,
  },
  category: {
    marginBottom: 32,
  },
  categoryTitle: {
    fontSize: 22,
    fontWeight: '700' as const,
    color: COLORS.text,
    marginBottom: 16,
  },
  menuItem: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  menuItemInfo: {
    flex: 1,
    marginRight: 12,
  },
  popularBadge: {
    backgroundColor: COLORS.warning,
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginBottom: 8,
  },
  popularText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: COLORS.white,
  },
  menuItemName: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: COLORS.text,
    marginBottom: 4,
  },
  menuItemDescription: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 8,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  menuItemPrice: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: COLORS.primary,
  },
  originalPrice: {
    fontSize: 16,
    color: COLORS.textMuted,
    textDecorationLine: 'line-through',
  },
  promoBadge: {
    backgroundColor: COLORS.success,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  promoText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: COLORS.white,
  },
  menuItemImage: {
    width: 100,
    height: 100,
    borderRadius: 8,
    backgroundColor: COLORS.border,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: COLORS.text,
  },
  closeButton: {
    padding: 4,
  },
  modalContent: {
    flex: 1,
  },
  modalImage: {
    width: '100%',
    height: 250,
    backgroundColor: COLORS.border,
  },
  modalInfo: {
    backgroundColor: COLORS.white,
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalItemName: {
    fontSize: 24,
    fontWeight: '800' as const,
    color: COLORS.text,
    marginBottom: 8,
  },
  modalItemDescription: {
    fontSize: 16,
    color: COLORS.textLight,
    marginBottom: 12,
  },
  modalItemPrice: {
    fontSize: 22,
    fontWeight: '700' as const,
    color: COLORS.primary,
  },
  optionGroup: {
    backgroundColor: COLORS.white,
    padding: 20,
    marginTop: 12,
  },
  optionGroupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  optionGroupName: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: COLORS.text,
  },
  requiredLabel: {
    fontSize: 14,
    color: COLORS.danger,
    fontWeight: '600' as const,
  },
  option: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 8,
    backgroundColor: COLORS.background,
    marginBottom: 8,
  },
  optionSelected: {
    backgroundColor: COLORS.primaryLight,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  optionName: {
    fontSize: 16,
    color: COLORS.text,
  },
  optionPrice: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: COLORS.textLight,
  },
  quantitySection: {
    backgroundColor: COLORS.white,
    padding: 20,
    marginTop: 12,
  },
  quantityLabel: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: COLORS.text,
    marginBottom: 16,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
  },
  quantityButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityValue: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: COLORS.text,
    minWidth: 40,
    textAlign: 'center',
  },
  modalFooter: {
    padding: 20,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  addButton: {
    backgroundColor: COLORS.primary,
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  addButtonText: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: COLORS.white,
  },
});
