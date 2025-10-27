import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ShoppingBag, Clock, DollarSign, MapPin, Phone } from 'lucide-react-native';
import { COLORS, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from '../../../src/utils/constants';
import { getOrders, updateOrderStatus } from '../../../src/api/orders';
import { getRestaurantsByOwner } from '../../../src/api/restaurants';
import { useAuthStore } from '../../../src/store/authStore';
import { Order, OrderStatus } from '../../../src/utils/types';

export default function OwnerOrdersScreen() {
  const queryClient = useQueryClient();
  const user = useAuthStore(state => state.user);
  const [filterStatus, setFilterStatus] = useState<OrderStatus | 'all'>('all');

  const restaurantsQuery = useQuery({
    queryKey: ['restaurants', 'owner', user?.id || ''],
    queryFn: () => getRestaurantsByOwner(user?.id || ''),
    enabled: !!user?.id,
  });

  const ordersQuery = useQuery({
    queryKey: ['orders'],
    queryFn: getOrders,
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      updateOrderStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      Alert.alert('Success', 'Order status updated');
    },
    onError: () => {
      Alert.alert('Error', 'Failed to update order status');
    },
  });

  const restaurants = restaurantsQuery.data || [];
  const myRestaurant = restaurants[0];
  const allOrders = ordersQuery.data || [];
  const myOrders = myRestaurant
    ? allOrders.filter(o => o.restaurantId === myRestaurant.id)
    : [];

  const filteredOrders =
    filterStatus === 'all'
      ? myOrders
      : myOrders.filter(o => o.status === filterStatus);

  const activeCount = myOrders.filter(
    o => o.status !== 'delivered' && o.status !== 'cancelled'
  ).length;
  const deliveredCount = myOrders.filter(o => o.status === 'delivered').length;
  const cancelledCount = myOrders.filter(o => o.status === 'cancelled').length;

  const handleUpdateStatus = (order: Order, newStatus: OrderStatus) => {
    Alert.alert(
      'Update Order Status',
      `Change status to ${ORDER_STATUS_LABELS[newStatus]}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: () => updateStatusMutation.mutate({ id: order.id, status: newStatus }),
        },
      ]
    );
  };

  const getNextStatus = (currentStatus: OrderStatus): OrderStatus | null => {
    switch (currentStatus) {
      case 'pending':
        return 'confirmed';
      case 'confirmed':
        return 'preparing';
      case 'preparing':
        return 'ready';
      case 'ready':
        return 'delivering';
      case 'delivering':
        return 'delivered';
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Orders</Text>
        {myRestaurant && (
          <Text style={styles.headerSubtitle}>{myRestaurant.name}</Text>
        )}
      </View>

      <View style={styles.filterBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <TouchableOpacity
            style={[styles.filterChip, filterStatus === 'all' && styles.filterChipActive]}
            onPress={() => setFilterStatus('all')}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.filterChipText,
                filterStatus === 'all' && styles.filterChipTextActive,
              ]}
            >
              All ({myOrders.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterChip,
              filterStatus === 'pending' && styles.filterChipActive,
            ]}
            onPress={() => setFilterStatus('pending')}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.filterChipText,
                filterStatus === 'pending' && styles.filterChipTextActive,
              ]}
            >
              Active ({activeCount})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterChip,
              filterStatus === 'delivered' && styles.filterChipActive,
            ]}
            onPress={() => setFilterStatus('delivered')}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.filterChipText,
                filterStatus === 'delivered' && styles.filterChipTextActive,
              ]}
            >
              Delivered ({deliveredCount})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.filterChip,
              filterStatus === 'cancelled' && styles.filterChipActive,
            ]}
            onPress={() => setFilterStatus('cancelled')}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.filterChipText,
                filterStatus === 'cancelled' && styles.filterChipTextActive,
              ]}
            >
              Cancelled ({cancelledCount})
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={ordersQuery.isRefetching}
            onRefresh={() => ordersQuery.refetch()}
          />
        }
      >
        {filteredOrders.length === 0 ? (
          <View style={styles.emptyState}>
            <ShoppingBag size={64} color={COLORS.lightGray} />
            <Text style={styles.emptyText}>No orders found</Text>
          </View>
        ) : (
          filteredOrders.map(order => {
            const nextStatus = getNextStatus(order.status);
            return (
              <View key={order.id} style={styles.orderCard}>
                <View style={styles.orderHeader}>
                  <View>
                    <Text style={styles.orderNumber}>{order.orderNumber}</Text>
                    <View style={styles.orderMeta}>
                      <Clock size={14} color={COLORS.textLight} />
                      <Text style={styles.orderMetaText}>
                        {new Date(order.placedAt).toLocaleString()}
                      </Text>
                    </View>
                  </View>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: ORDER_STATUS_COLORS[order.status] },
                    ]}
                  >
                    <Text style={styles.statusText}>
                      {ORDER_STATUS_LABELS[order.status]}
                    </Text>
                  </View>
                </View>

                <View style={styles.orderDetails}>
                  <View style={styles.orderDetail}>
                    <MapPin size={16} color={COLORS.gray} />
                    <Text style={styles.orderDetailText} numberOfLines={1}>
                      {order.deliveryAddress}
                    </Text>
                  </View>
                  <View style={styles.orderDetail}>
                    <Phone size={16} color={COLORS.gray} />
                    <Text style={styles.orderDetailText}>{order.customerPhone}</Text>
                  </View>
                  <View style={styles.orderDetail}>
                    <DollarSign size={16} color={COLORS.gray} />
                    <Text style={styles.orderDetailText}>${order.total.toFixed(2)}</Text>
                  </View>
                </View>

                <View style={styles.orderItems}>
                  <Text style={styles.orderItemsTitle}>Items:</Text>
                  {order.items.map((item, index) => (
                    <Text key={index} style={styles.orderItemText}>
                      {item.quantity}x {item.menuItemName}
                    </Text>
                  ))}
                </View>

                {nextStatus && order.status !== 'delivered' && order.status !== 'cancelled' && (
                  <TouchableOpacity
                    style={styles.updateButton}
                    onPress={() => handleUpdateStatus(order, nextStatus)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.updateButtonText}>
                      Mark as {ORDER_STATUS_LABELS[nextStatus]}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          })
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
  header: {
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
  filterBar: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.background,
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: COLORS.text,
  },
  filterChipTextActive: {
    color: COLORS.white,
  },
  content: {
    flex: 1,
    paddingTop: 12,
  },
  orderCard: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  orderNumber: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: COLORS.text,
    marginBottom: 4,
  },
  orderMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  orderMetaText: {
    fontSize: 13,
    color: COLORS.textLight,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700' as const,
    color: COLORS.white,
  },
  orderDetails: {
    marginBottom: 12,
    gap: 8,
  },
  orderDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  orderDetailText: {
    fontSize: 14,
    color: COLORS.textLight,
    flex: 1,
  },
  orderItems: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginBottom: 12,
  },
  orderItemsTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: COLORS.text,
    marginBottom: 8,
  },
  orderItemText: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 4,
  },
  updateButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  updateButtonText: {
    fontSize: 14,
    fontWeight: '700' as const,
    color: COLORS.white,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 64,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textLight,
    marginTop: 16,
  },
});
