import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MapPin, Clock, CreditCard } from 'lucide-react-native';
import { getOrderById, cancelOrder } from '../../src/api/orders';
import { useCartStore } from '../../src/store/cartStore';
import { Order } from '../../src/utils/types';
import { COLORS, ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from '../../src/utils/constants';

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const addToCart = useCartStore(state => state.addItem);

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    loadOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const loadOrder = async () => {
    if (!id || typeof id !== 'string') return;
    try {
      setIsLoading(true);
      const orderData = await getOrderById(id);
      setOrder(orderData);
    } catch (error) {
      console.error('Error loading order:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelOrder = () => {
    if (!order || order.status === 'cancelled' || order.status === 'delivered') return;

    Alert.alert(
      'Cancel Order',
      'Are you sure you want to cancel this order?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelOrder(order.id, 'Cancelled by customer');
              loadOrder();
              Alert.alert('Success', 'Order cancelled successfully');
            } catch (error) {
              console.error('Error cancelling order:', error);
              Alert.alert('Error', 'Failed to cancel order');
            }
          },
        },
      ]
    );
  };

  const handleReorder = () => {
    if (!order) return;

    order.items.forEach(item => {
      addToCart({
        menuItem: {
          id: item.menuItemId,
          name: item.menuItemName,
          image: item.menuItemImage,
          price: item.price,
          restaurantId: order.restaurantId,
          description: '',
          categoryId: '',
          categoryName: '',
          isPopular: false,
          isAvailable: true,
          createdAt: '',
        },
        quantity: item.quantity,
        selectedOptions: item.selectedOptions,
        notes: item.notes,
        itemTotal: item.itemTotal,
      });
    });

    Alert.alert('Added to Cart', 'All items have been added to your cart', [
      {
        text: 'View Cart',
        onPress: () => router.push('/cart'),
      },
      { text: 'OK' },
    ]);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.primary} style={styles.loader} />
      </SafeAreaView>
    );
  }

  if (!order) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Order not found</Text>
      </SafeAreaView>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: order.orderNumber }} />
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <ScrollView style={styles.content}>
          <View style={styles.statusCard}>
            <View style={[
              styles.statusBadge,
              { backgroundColor: ORDER_STATUS_COLORS[order.status] }
            ]}>
              <Text style={styles.statusText}>
                {ORDER_STATUS_LABELS[order.status]}
              </Text>
            </View>
            <Text style={styles.orderNumber}>{order.orderNumber}</Text>
            <Text style={styles.orderDate}>
              {new Date(order.placedAt).toLocaleDateString()} at{' '}
              {new Date(order.placedAt).toLocaleTimeString()}
            </Text>

            {order.estimatedDeliveryTime && order.status !== 'delivered' && order.status !== 'cancelled' && (
              <View style={styles.etaContainer}>
                <Clock size={20} color={COLORS.primary} />
                <Text style={styles.etaText}>
                  Estimated delivery: {new Date(order.estimatedDeliveryTime).toLocaleTimeString()}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Restaurant</Text>
            <View style={styles.restaurantInfo}>
              {order.restaurantImage && (
                <Image
                  source={{ uri: order.restaurantImage }}
                  style={styles.restaurantImage}
                />
              )}
              <Text style={styles.restaurantName}>{order.restaurantName}</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Items</Text>
            {order.items.map((item, index) => (
              <View key={index} style={styles.orderItem}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemQuantity}>{item.quantity}x</Text>
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemName}>{item.menuItemName}</Text>
                    {item.selectedOptions.length > 0 && (
                      <View style={styles.optionsContainer}>
                        {item.selectedOptions.map(group => (
                          <Text key={group.groupId} style={styles.optionText}>
                            {group.groupName}: {group.options.map(o => o.name).join(', ')}
                          </Text>
                        ))}
                      </View>
                    )}
                    {item.notes && (
                      <Text style={styles.notesText}>Note: {item.notes}</Text>
                    )}
                  </View>
                  <Text style={styles.itemPrice}>${item.itemTotal.toFixed(2)}</Text>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Delivery Details</Text>
            <View style={styles.detailRow}>
              <MapPin size={20} color={COLORS.textLight} />
              <View style={styles.detailInfo}>
                <Text style={styles.detailLabel}>Address</Text>
                <Text style={styles.detailValue}>{order.deliveryAddress}</Text>
              </View>
            </View>
            {order.deliveryInstructions && (
              <View style={styles.instructionsBox}>
                <Text style={styles.instructionsLabel}>Instructions:</Text>
                <Text style={styles.instructionsText}>{order.deliveryInstructions}</Text>
              </View>
            )}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Payment</Text>
            <View style={styles.detailRow}>
              <CreditCard size={20} color={COLORS.textLight} />
              <View style={styles.detailInfo}>
                <Text style={styles.detailLabel}>Method</Text>
                <Text style={styles.detailValue}>
                  {order.paymentMethod === 'card' ? 'Credit/Debit Card' : 'Cash on Delivery'}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Order Summary</Text>
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>${order.subtotal.toFixed(2)}</Text>
            </View>
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Delivery Fee</Text>
              <Text style={styles.summaryValue}>${order.deliveryFee.toFixed(2)}</Text>
            </View>
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tax</Text>
              <Text style={styles.summaryValue}>${order.tax.toFixed(2)}</Text>
            </View>
            
            {order.discount > 0 && (
              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, styles.discountLabel]}>Discount</Text>
                <Text style={[styles.summaryValue, styles.discountValue]}>
                  -${order.discount.toFixed(2)}
                </Text>
              </View>
            )}
            
            <View style={styles.divider} />
            
            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>${order.total.toFixed(2)}</Text>
            </View>
          </View>

          <View style={styles.actionsContainer}>
            {order.status !== 'cancelled' && order.status !== 'delivered' && (
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={handleCancelOrder}
                activeOpacity={0.8}
              >
                <Text style={styles.cancelButtonText}>Cancel Order</Text>
              </TouchableOpacity>
            )}

            {order.status === 'delivered' && (
              <TouchableOpacity
                style={styles.reorderButton}
                onPress={handleReorder}
                activeOpacity={0.8}
              >
                <Text style={styles.reorderButtonText}>Reorder</Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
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
  statusCard: {
    backgroundColor: COLORS.white,
    padding: 24,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  statusBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 16,
  },
  statusText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700' as const,
  },
  orderNumber: {
    fontSize: 24,
    fontWeight: '800' as const,
    color: COLORS.text,
    marginBottom: 8,
  },
  orderDate: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  etaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  etaText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: COLORS.primary,
  },
  section: {
    backgroundColor: COLORS.white,
    padding: 20,
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: COLORS.text,
    marginBottom: 16,
  },
  restaurantInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  restaurantImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: COLORS.border,
  },
  restaurantName: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: COLORS.text,
  },
  orderItem: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  itemHeader: {
    flexDirection: 'row',
    gap: 12,
  },
  itemQuantity: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: COLORS.text,
    minWidth: 30,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: COLORS.text,
    marginBottom: 4,
  },
  optionsContainer: {
    marginTop: 4,
  },
  optionText: {
    fontSize: 13,
    color: COLORS.textLight,
    marginBottom: 2,
  },
  notesText: {
    fontSize: 13,
    color: COLORS.textLight,
    fontStyle: 'italic',
    marginTop: 4,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: COLORS.text,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 12,
  },
  detailInfo: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '500' as const,
  },
  instructionsBox: {
    backgroundColor: COLORS.background,
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  instructionsLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: COLORS.text,
    marginBottom: 4,
  },
  instructionsText: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  summaryCard: {
    backgroundColor: COLORS.white,
    padding: 20,
    marginTop: 12,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: COLORS.text,
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 16,
    color: COLORS.textLight,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: COLORS.text,
  },
  discountLabel: {
    color: COLORS.success,
  },
  discountValue: {
    color: COLORS.success,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 12,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: COLORS.text,
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: COLORS.primary,
  },
  actionsContainer: {
    padding: 20,
    gap: 12,
  },
  cancelButton: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.danger,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: COLORS.danger,
  },
  reorderButton: {
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  reorderButtonText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: COLORS.white,
  },
});
