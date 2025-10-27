import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { MenuItem } from '../utils/types';
import { COLORS } from '../utils/constants';

interface DishCardProps {
  dish: MenuItem;
  onPress: () => void;
  horizontal?: boolean;
}

export function DishCard({ dish, onPress, horizontal = false }: DishCardProps) {
  const displayPrice = dish.discountedPrice || dish.price;

  if (horizontal) {
    return (
      <TouchableOpacity style={styles.horizontalContainer} onPress={onPress} activeOpacity={0.7}>
        <Image source={{ uri: dish.image }} style={styles.horizontalImage} />
        {dish.hasPromo && dish.promoLabel && (
          <View style={styles.promoLabelHorizontal}>
            <Text style={styles.promoText}>{dish.promoLabel}</Text>
          </View>
        )}
        <View style={styles.horizontalContent}>
          <Text style={styles.horizontalName} numberOfLines={1}>{dish.name}</Text>
          <Text style={styles.horizontalPrice}>${displayPrice.toFixed(2)}</Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
      <Image source={{ uri: dish.image }} style={styles.image} />
      {dish.hasPromo && dish.promoLabel && (
        <View style={styles.promoLabel}>
          <Text style={styles.promoText}>{dish.promoLabel}</Text>
        </View>
      )}
      {dish.isPopular && (
        <View style={styles.popularBadge}>
          <Text style={styles.popularText}>Popular</Text>
        </View>
      )}
      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={2}>{dish.name}</Text>
        <Text style={styles.description} numberOfLines={2}>{dish.description}</Text>
        <View style={styles.footer}>
          <View style={styles.priceContainer}>
            <Text style={styles.price}>${displayPrice.toFixed(2)}</Text>
            {dish.discountedPrice && (
              <Text style={styles.originalPrice}>${dish.price.toFixed(2)}</Text>
            )}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.cardBackground,
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  image: {
    width: '100%',
    height: 180,
    backgroundColor: COLORS.veryLightGray,
  },
  promoLabel: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  promoText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700' as const,
  },
  popularBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: COLORS.warning,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  popularText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700' as const,
  },
  content: {
    padding: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: COLORS.text,
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 8,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  price: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: COLORS.primary,
  },
  originalPrice: {
    fontSize: 14,
    color: COLORS.textMuted,
    textDecorationLine: 'line-through',
  },
  horizontalContainer: {
    width: 150,
    marginRight: 12,
    backgroundColor: COLORS.cardBackground,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  horizontalImage: {
    width: '100%',
    height: 120,
    backgroundColor: COLORS.veryLightGray,
  },
  promoLabelHorizontal: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  horizontalContent: {
    padding: 10,
  },
  horizontalName: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: COLORS.text,
    marginBottom: 4,
  },
  horizontalPrice: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: COLORS.primary,
  },
});
