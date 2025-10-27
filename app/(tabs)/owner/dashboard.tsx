import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import {
  DollarSign,
  ShoppingBag,
  UtensilsCrossed,
  ShieldCheck,
  Plus,
  Edit,
  TrendingUp,
  AlertCircle,
} from 'lucide-react-native';
import { COLORS } from '../../../src/utils/constants';
import { getRestaurantsByOwner } from '../../../src/api/restaurants';
import { getOrders } from '../../../src/api/orders';
import { getMenuItemsByRestaurant } from '../../../src/api/menu';
import { getCertificationsByRestaurant } from '../../../src/api/certifications';
import { useAuthStore } from '../../../src/store/authStore';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  onPress?: () => void;
}

function StatCard({ title, value, icon, color, onPress }: StatCardProps) {
  return (
    <TouchableOpacity
      style={[styles.statCard, { borderLeftColor: color }]}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      disabled={!onPress}
    >
      <View style={[styles.statIcon, { backgroundColor: color + '20' }]}>
        {icon}
      </View>
      <View style={styles.statContent}>
        <Text style={styles.statTitle}>{title}</Text>
        <Text style={styles.statValue}>{value}</Text>
      </View>
    </TouchableOpacity>
  );
}

interface QuickActionProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  color: string;
  onPress: () => void;
}

function QuickAction({ title, subtitle, icon, color, onPress }: QuickActionProps) {
  return (
    <TouchableOpacity style={styles.actionCard} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.actionIcon, { backgroundColor: color + '20' }]}>
        {icon}
      </View>
      <View style={styles.actionContent}>
        <Text style={styles.actionTitle}>{title}</Text>
        <Text style={styles.actionSubtitle}>{subtitle}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function OwnerDashboardScreen() {
  const router = useRouter();
  const user = useAuthStore(state => state.user);

  const restaurantsQuery = useQuery({
    queryKey: ['restaurants', 'owner', user?.id],
    queryFn: () => getRestaurantsByOwner(user?.id || ''),
    enabled: !!user?.id,
  });

  const ordersQuery = useQuery({
    queryKey: ['orders'],
    queryFn: getOrders,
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

  const certificationsQuery = useQuery({
    queryKey: ['certifications', 'restaurant'],
    queryFn: async () => {
      const restaurants = await getRestaurantsByOwner(user?.id || '');
      if (restaurants.length > 0) {
        return getCertificationsByRestaurant(restaurants[0].id);
      }
      return [];
    },
    enabled: !!user?.id,
  });

  const restaurants = restaurantsQuery.data || [];
  const myRestaurant = restaurants[0];
  const allOrders = ordersQuery.data || [];
  const myOrders = myRestaurant
    ? allOrders.filter(o => o.restaurantId === myRestaurant.id)
    : [];
  const menuItems = menuQuery.data || [];
  const certifications = certificationsQuery.data || [];

  const activeOrders = myOrders.filter(
    o => o.status !== 'delivered' && o.status !== 'cancelled'
  ).length;

  const totalRevenue = myOrders
    .filter(o => o.status === 'delivered')
    .reduce((sum, order) => sum + order.total, 0);

  const pendingCertifications = certifications.filter(c => c.status === 'pending').length;

  const handleRefresh = () => {
    restaurantsQuery.refetch();
    ordersQuery.refetch();
    menuQuery.refetch();
    certificationsQuery.refetch();
  };

  const isRefreshing =
    restaurantsQuery.isRefetching ||
    ordersQuery.isRefetching ||
    menuQuery.isRefetching ||
    certificationsQuery.isRefetching;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Restaurant Dashboard</Text>
          {myRestaurant && (
            <Text style={styles.headerSubtitle}>{myRestaurant.name}</Text>
          )}
        </View>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }
      >
        {!myRestaurant && (
          <View style={styles.noRestaurant}>
            <AlertCircle size={64} color={COLORS.warning} />
            <Text style={styles.noRestaurantTitle}>No Restaurant Found</Text>
            <Text style={styles.noRestaurantText}>
              Please contact admin to set up your restaurant
            </Text>
          </View>
        )}

        {myRestaurant && (
          <>
            <View style={styles.statsGrid}>
              <StatCard
                title="Total Revenue"
                value={`$${totalRevenue.toFixed(2)}`}
                icon={<DollarSign size={24} color={COLORS.success} />}
                color={COLORS.success}
              />
              <StatCard
                title="Active Orders"
                value={activeOrders}
                icon={<ShoppingBag size={24} color={COLORS.primary} />}
                color={COLORS.primary}
                onPress={() => router.push('/(tabs)/owner/orders')}
              />
              <StatCard
                title="Total Orders"
                value={myOrders.length}
                icon={<TrendingUp size={24} color={COLORS.info} />}
                color={COLORS.info}
              />
              <StatCard
                title="Menu Items"
                value={menuItems.length}
                icon={<UtensilsCrossed size={24} color={COLORS.secondary} />}
                color={COLORS.secondary}
                onPress={() => router.push('/(tabs)/owner/menu')}
              />
              <StatCard
                title="Certifications"
                value={certifications.length}
                icon={<ShieldCheck size={24} color={COLORS.halal} />}
                color={COLORS.halal}
              />
              <StatCard
                title="Rating"
                value={myRestaurant.rating.toFixed(1)}
                icon={<TrendingUp size={24} color={COLORS.rating} />}
                color={COLORS.rating}
              />
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Quick Actions</Text>

              <QuickAction
                title="Manage Menu"
                subtitle="Add, edit, or remove menu items"
                icon={<UtensilsCrossed size={24} color={COLORS.primary} />}
                color={COLORS.primary}
                onPress={() => router.push('/(tabs)/owner/menu')}
              />

              <QuickAction
                title="View Orders"
                subtitle={`${activeOrders} active orders`}
                icon={<ShoppingBag size={24} color={COLORS.primary} />}
                color={COLORS.primary}
                onPress={() => router.push('/(tabs)/owner/orders')}
              />

              <QuickAction
                title="Add Menu Item"
                subtitle="Create a new dish"
                icon={<Plus size={24} color={COLORS.success} />}
                color={COLORS.success}
                onPress={() => router.push('/(tabs)/owner/menu')}
              />

              <QuickAction
                title="Edit Restaurant"
                subtitle="Update restaurant details"
                icon={<Edit size={24} color={COLORS.secondary} />}
                color={COLORS.secondary}
                onPress={() => {}}
              />
            </View>

            {pendingCertifications > 0 && (
              <View style={styles.alertBanner}>
                <AlertCircle size={24} color={COLORS.warning} />
                <View style={styles.alertContent}>
                  <Text style={styles.alertTitle}>Certification Pending</Text>
                  <Text style={styles.alertText}>
                    {pendingCertifications} certification{pendingCertifications > 1 ? 's' : ''}{' '}
                    awaiting admin review
                  </Text>
                </View>
              </View>
            )}

            {!myRestaurant.halalCertified && (
              <View style={styles.infoBanner}>
                <ShieldCheck size={24} color={COLORS.info} />
                <View style={styles.alertContent}>
                  <Text style={styles.infoTitle}>Get Halal Certified</Text>
                  <Text style={styles.infoText}>
                    Upload your halal certification to increase customer trust
                  </Text>
                </View>
              </View>
            )}
          </>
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
    fontSize: 28,
    fontWeight: '700' as const,
    color: COLORS.text,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: COLORS.textLight,
  },
  content: {
    flex: 1,
  },
  noRestaurant: {
    alignItems: 'center',
    padding: 48,
  },
  noRestaurantTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: COLORS.text,
    marginTop: 16,
    marginBottom: 8,
  },
  noRestaurantText: {
    fontSize: 16,
    color: COLORS.textLight,
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 12,
  },
  statCard: {
    width: '48%',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    margin: '1%',
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  statContent: {
    flex: 1,
  },
  statTitle: {
    fontSize: 12,
    color: COLORS.textLight,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: COLORS.text,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: COLORS.text,
    marginBottom: 16,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: COLORS.text,
    marginBottom: 4,
  },
  actionSubtitle: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.warning + '20',
    borderRadius: 12,
    padding: 16,
    margin: 16,
    borderWidth: 1,
    borderColor: COLORS.warning,
  },
  alertContent: {
    flex: 1,
    marginLeft: 12,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: COLORS.warning,
    marginBottom: 4,
  },
  alertText: {
    fontSize: 14,
    color: COLORS.text,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.info + '20',
    borderRadius: 12,
    padding: 16,
    margin: 16,
    borderWidth: 1,
    borderColor: COLORS.info,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: COLORS.info,
    marginBottom: 4,
  },
  infoText: {
    fontSize: 14,
    color: COLORS.text,
  },
});
