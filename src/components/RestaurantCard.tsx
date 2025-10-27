import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Restaurant } from '../utils/types';
import { COLORS } from '../utils/constants';
import { Star, Clock, DollarSign } from 'lucide-react-native';
import { HalalBadge } from './HalalBadge';

interface RestaurantCardProps {
  restaurant: Restaurant;
  onPress: () => void;
}

export function RestaurantCard({ restaurant, onPress }: RestaurantCardProps) {
  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
      <Image source={{ uri: restaurant.image }} style={styles.image} />
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.name} numberOfLines={1}>{restaurant.name}</Text>
          {restaurant.halalCertified && (
            <View style={styles.badge}>
              <HalalBadge />
            </View>
          )}
        </View>
        
        <View style={styles.infoRow}>
          <View style={styles.rating}>
            <Star size={14} color={COLORS.rating} fill={COLORS.rating} />
            <Text style={styles.ratingText}>{restaurant.rating.toFixed(1)}</Text>
            <Text style={styles.reviewCount}>({restaurant.reviewCount})</Text>
          </View>
          
          <View style={styles.dot} />
          
          <View style={styles.time}>
            <Clock size={14} color={COLORS.textLight} />
            <Text style={styles.timeText}>{restaurant.deliveryTime}</Text>
          </View>
          
          {restaurant.distance !== undefined && (
            <>
              <View style={styles.dot} />
              <Text style={styles.distance}>{restaurant.distance} km</Text>
            </>
          )}
        </View>

        <View style={styles.cuisineRow}>
          {restaurant.cuisineTypes.slice(0, 2).map((cuisine, index) => (
            <Text key={index} style={styles.cuisine}>
              {cuisine}
              {index < Math.min(restaurant.cuisineTypes.length, 2) - 1 ? ' • ' : ''}
            </Text>
          ))}
        </View>

        <View style={styles.footer}>
          <View style={styles.deliveryFee}>
            <DollarSign size={14} color={COLORS.textLight} />
            <Text style={styles.feeText}>${restaurant.deliveryFee.toFixed(2)} delivery</Text>
          </View>
          {!restaurant.isOpen && (
            <View style={styles.closed}>
              <Text style={styles.closedText}>Closed</Text>
            </View>
          )}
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
    height: 160,
    backgroundColor: COLORS.veryLightGray,
  },
  content: {
    padding: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  name: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: COLORS.text,
    flex: 1,
  },
  badge: {
    marginLeft: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: COLORS.text,
  },
  reviewCount: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: COLORS.lightGray,
    marginHorizontal: 8,
  },
  time: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timeText: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  distance: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  cuisineRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  cuisine: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  deliveryFee: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  feeText: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  closed: {
    backgroundColor: COLORS.danger,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  closedText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600' as const,
  },
});
