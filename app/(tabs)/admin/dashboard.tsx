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
import {
  Store,
  ShieldCheck,
  ShoppingBag,
  Users,
  TrendingUp,
  AlertCircle,
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { COLORS } from '../../../src/utils/constants';
import { getRestaurants } from '../../../src/api/restaurants';
import { getCertifications } from '../../../src/api/certifications';
import { getOrders } from '../../../src/api/orders';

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
  onPress: () => void;
}

function QuickAction({ title, subtitle, icon, onPress }: QuickActionProps) {
  return (
    <TouchableOpacity style={styles.actionCard} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.actionIcon}>{icon}</View>
      <View style={styles.actionContent}>
        <Text style={styles.actionTitle}>{title}</Text>
        <Text style={styles.actionSubtitle}>{subtitle}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function AdminDashboardScreen() {
  const router = useRouter();

  const restaurantsQuery = useQuery({
    queryKey: ['restaurants'],
    queryFn: getRestaurants,
  });

  const certificationsQuery = useQuery({
    queryKey: ['certifications'],
    queryFn: getCertifications,
  });

  const ordersQuery = useQuery({
    queryKey: ['orders'],
    queryFn: getOrders,
  });

  const restaurants = restaurantsQuery.data || [];
  const certifications = certificationsQuery.data || [];
  const orders = ordersQuery.data || [];

  const pendingCertifications = certifications.filter(c => c.status === 'pending').length;
  const halalCertifiedRestaurants = restaurants.filter(r => r.halalCertified).length;
  const activeOrders = orders.filter(o => 
    o.status !== 'delivered' && o.status !== 'cancelled'
  ).length;

  const totalRevenue = orders
    .filter(o => o.status === 'delivered')
    .reduce((sum, order) => sum + order.total, 0);

  const handleRefresh = () => {
    restaurantsQuery.refetch();
    certificationsQuery.refetch();
    ordersQuery.refetch();
  };

  const isRefreshing = 
    restaurantsQuery.isRefetching ||
    certificationsQuery.isRefetching ||
    ordersQuery.isRefetching;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Admin Dashboard</Text>
        <Text style={styles.headerSubtitle}>Manage Halal Eats Platform</Text>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }
      >
        <View style={styles.statsGrid}>
          <StatCard
            title="Total Restaurants"
            value={restaurants.length}
            icon={<Store size={24} color={COLORS.primary} />}
            color={COLORS.primary}
            onPress={() => router.push('/(tabs)/admin/restaurants')}
          />
          <StatCard
            title="Halal Certified"
            value={halalCertifiedRestaurants}
            icon={<ShieldCheck size={24} color={COLORS.success} />}
            color={COLORS.success}
          />
          <StatCard
            title="Pending Certs"
            value={pendingCertifications}
            icon={<AlertCircle size={24} color={COLORS.warning} />}
            color={COLORS.warning}
            onPress={() => router.push('/(tabs)/admin/certifications')}
          />
          <StatCard
            title="Active Orders"
            value={activeOrders}
            icon={<ShoppingBag size={24} color={COLORS.info} />}
            color={COLORS.info}
          />
          <StatCard
            title="Total Orders"
            value={orders.length}
            icon={<TrendingUp size={24} color={COLORS.secondary} />}
            color={COLORS.secondary}
          />
          <StatCard
            title="Total Revenue"
            value={`$${totalRevenue.toFixed(2)}`}
            icon={<Users size={24} color={COLORS.primary} />}
            color={COLORS.primary}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>

          <QuickAction
            title="Review Certifications"
            subtitle={`${pendingCertifications} pending review`}
            icon={<ShieldCheck size={24} color={COLORS.primary} />}
            onPress={() => router.push('/(tabs)/admin/certifications')}
          />

          <QuickAction
            title="Manage Restaurants"
            subtitle="View and edit all restaurants"
            icon={<Store size={24} color={COLORS.primary} />}
            onPress={() => router.push('/(tabs)/admin/restaurants')}
          />

          <QuickAction
            title="Platform Analytics"
            subtitle="View detailed statistics"
            icon={<TrendingUp size={24} color={COLORS.primary} />}
            onPress={() => {}}
          />
        </View>

        {pendingCertifications > 0 && (
          <TouchableOpacity
            style={styles.alertBanner}
            onPress={() => router.push('/(tabs)/admin/certifications')}
            activeOpacity={0.8}
          >
            <AlertCircle size={24} color={COLORS.warning} />
            <View style={styles.alertContent}>
              <Text style={styles.alertTitle}>Action Required</Text>
              <Text style={styles.alertText}>
                {pendingCertifications} certification{pendingCertifications > 1 ? 's' : ''} pending your review
              </Text>
            </View>
          </TouchableOpacity>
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
    backgroundColor: COLORS.primary + '20',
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
});
