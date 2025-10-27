import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MapPin, CreditCard, Wallet } from 'lucide-react-native';
import { useAuthStore } from '../src/store/authStore';
import { useCartStore } from '../src/store/cartStore';
import { createOrder } from '../src/api/orders';
import { COLORS } from '../src/utils/constants';

export default function CheckoutScreen() {
  const router = useRouter();
  const user = useAuthStore(state => state.user);
  const { items, clearCart, getCartTotal } = useCartStore();

  const [deliveryType, setDeliveryType] = useState<'delivery' | 'pickup'>('delivery');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cash'>('card');
  const [address, setAddress] = useState<string>(user?.address || '');
  const [instructions, setInstructions] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const subtotal = getCartTotal();
  const deliveryFee = deliveryType === 'delivery' ? 2.99 : 0;
  const tax = subtotal * 0.08;
  const total = subtotal + deliveryFee + tax;

  const handlePlaceOrder = async () => {
    if (!user) return;
    
    if (deliveryType === 'delivery' && !address.trim()) {
      Alert.alert('Error', 'Please enter a delivery address');
      return;
    }

    if (items.length === 0) {
      Alert.alert('Error', 'Your cart is empty');
      return;
    }

    const restaurantId = items[0].menuItem.restaurantId;
    const hasMultipleRestaurants = items.some(item => item.menuItem.restaurantId !== restaurantId);
    
    if (hasMultipleRestaurants) {
      Alert.alert('Error', 'All items must be from the same restaurant');
      return;
    }

    try {
      setIsProcessing(true);

      const orderData = {
        customerId: user.id,
        customerName: user.name,
        customerPhone: user.phone,
        restaurantId,
        restaurantName: items[0].menuItem.restaurantId,
        restaurantImage: items[0].menuItem.image,
        items: items.map(item => ({
          menuItemId: item.menuItem.id,
          menuItemName: item.menuItem.name,
          menuItemImage: item.menuItem.image,
          quantity: item.quantity,
          price: item.menuItem.discountedPrice || item.menuItem.price,
          selectedOptions: item.selectedOptions,
          notes: item.notes,
          itemTotal: item.itemTotal,
        })),
        subtotal,
        deliveryFee,
        tax,
        discount: 0,
        total,
        status: 'pending' as const,
        paymentMethod,
        deliveryAddress: address,
        deliveryType,
        deliveryInstructions: instructions || undefined,
        estimatedDeliveryTime: new Date(Date.now() + 45 * 60000).toISOString(),
      };

      const order = await createOrder(orderData);
      
      clearCart();
      
      Alert.alert(
        'Order Placed!',
        `Your order #${order.orderNumber} has been placed successfully.`,
        [
          {
            text: 'OK',
            onPress: () => {
              router.replace(`/order/${order.id}`);
            },
          },
        ]
      );
    } catch (error) {
      console.error('Error placing order:', error);
      Alert.alert('Error', 'Failed to place order. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: 'Checkout' }} />
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <ScrollView style={styles.content}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Delivery Type</Text>
            <View style={styles.optionGroup}>
              <TouchableOpacity
                style={[styles.option, deliveryType === 'delivery' && styles.optionActive]}
                onPress={() => setDeliveryType('delivery')}
                activeOpacity={0.7}
              >
                <Text style={[styles.optionText, deliveryType === 'delivery' && styles.optionTextActive]}>
                  Delivery
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.option, deliveryType === 'pickup' && styles.optionActive]}
                onPress={() => setDeliveryType('pickup')}
                activeOpacity={0.7}
              >
                <Text style={[styles.optionText, deliveryType === 'pickup' && styles.optionTextActive]}>
                  Pickup
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {deliveryType === 'delivery' && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Delivery Address</Text>
              <View style={styles.inputContainer}>
                <MapPin size={20} color={COLORS.textLight} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter delivery address"
                  value={address}
                  onChangeText={setAddress}
                  multiline
                />
              </View>
              <TextInput
                style={styles.textArea}
                placeholder="Delivery instructions (optional)"
                value={instructions}
                onChangeText={setInstructions}
                multiline
                numberOfLines={3}
              />
            </View>
          )}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Payment Method</Text>
            <TouchableOpacity
              style={[styles.paymentOption, paymentMethod === 'card' && styles.paymentOptionActive]}
              onPress={() => setPaymentMethod('card')}
              activeOpacity={0.7}
            >
              <CreditCard size={24} color={paymentMethod === 'card' ? COLORS.primary : COLORS.textLight} />
              <View style={styles.paymentInfo}>
                <Text style={[styles.paymentText, paymentMethod === 'card' && styles.paymentTextActive]}>
                  Credit/Debit Card
                </Text>
                <Text style={styles.paymentSubtext}>•••• 4242</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.paymentOption, paymentMethod === 'cash' && styles.paymentOptionActive]}
              onPress={() => setPaymentMethod('cash')}
              activeOpacity={0.7}
            >
              <Wallet size={24} color={paymentMethod === 'cash' ? COLORS.primary : COLORS.textLight} />
              <View style={styles.paymentInfo}>
                <Text style={[styles.paymentText, paymentMethod === 'cash' && styles.paymentTextActive]}>
                  Cash on Delivery
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Order Summary</Text>
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>${subtotal.toFixed(2)}</Text>
            </View>
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Delivery Fee</Text>
              <Text style={styles.summaryValue}>${deliveryFee.toFixed(2)}</Text>
            </View>
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tax</Text>
              <Text style={styles.summaryValue}>${tax.toFixed(2)}</Text>
            </View>
            
            <View style={styles.divider} />
            
            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.placeOrderButton, isProcessing && styles.placeOrderButtonDisabled]}
            onPress={handlePlaceOrder}
            disabled={isProcessing}
            activeOpacity={0.8}
          >
            <Text style={styles.placeOrderButtonText}>
              {isProcessing ? 'Processing...' : `Place Order • $${total.toFixed(2)}`}
            </Text>
          </TouchableOpacity>
        </View>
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
  section: {
    backgroundColor: COLORS.white,
    padding: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: COLORS.text,
    marginBottom: 16,
  },
  optionGroup: {
    flexDirection: 'row',
    gap: 12,
  },
  option: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    backgroundColor: COLORS.background,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  optionActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  optionText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: COLORS.textLight,
  },
  optionTextActive: {
    color: COLORS.primary,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 8,
    padding: 12,
    gap: 12,
    marginBottom: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: COLORS.text,
  },
  textArea: {
    backgroundColor: COLORS.background,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: COLORS.text,
    textAlignVertical: 'top',
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 8,
    backgroundColor: COLORS.background,
    borderWidth: 2,
    borderColor: COLORS.border,
    marginBottom: 12,
    gap: 16,
  },
  paymentOptionActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  paymentInfo: {
    flex: 1,
  },
  paymentText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: COLORS.text,
    marginBottom: 4,
  },
  paymentTextActive: {
    color: COLORS.primary,
  },
  paymentSubtext: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  summaryCard: {
    backgroundColor: COLORS.white,
    padding: 20,
    marginBottom: 12,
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
  footer: {
    padding: 20,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  placeOrderButton: {
    backgroundColor: COLORS.primary,
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  placeOrderButtonDisabled: {
    opacity: 0.6,
  },
  placeOrderButtonText: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: COLORS.white,
  },
});
