import { Stack } from 'expo-router';
import React from 'react';

export default function OwnerLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="dashboard" />
      <Stack.Screen name="orders" />
      <Stack.Screen name="menu" />
    </Stack>
  );
}
