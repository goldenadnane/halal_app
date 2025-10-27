import { Tabs } from "expo-router";
import { Home, Search, ShoppingBag, User, LayoutDashboard } from "lucide-react-native";
import React from "react";
import { useAuthStore } from "../../src/store/authStore";
import { COLORS } from "../../src/utils/constants";

export default function TabLayout() {
  const user = useAuthStore(state => state.user);
  const isOwner = user?.role === 'owner';
  const isAdmin = user?.role === 'admin';
  const isCustomer = user?.role === 'customer';

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.gray,
        headerShown: false,
        tabBarStyle: {
          backgroundColor: COLORS.white,
          borderTopColor: COLORS.border,
          borderTopWidth: 1,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          href: isCustomer ? '/' : null,
          title: "Home",
          tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          href: isCustomer ? '/search' : null,
          title: "Search",
          tabBarIcon: ({ color, size }) => <Search color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          href: isCustomer ? '/orders' : null,
          title: "Orders",
          tabBarIcon: ({ color, size }) => <ShoppingBag color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="owner"
        options={{
          href: isOwner ? ('/(tabs)/owner' as any) : null,
          title: "Dashboard",
          tabBarIcon: ({ color, size }) => <LayoutDashboard color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="admin"
        options={{
          href: isAdmin ? ('/(tabs)/admin' as any) : null,
          title: "Dashboard",
          tabBarIcon: ({ color, size }) => <LayoutDashboard color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size }) => <User color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}
