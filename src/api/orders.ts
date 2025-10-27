import { Order, OrderStatus } from '../utils/types';
import { loadData, saveData, STORAGE_KEYS } from './storage';
import { INITIAL_ORDERS } from '../mock/data';

export async function getOrders(): Promise<Order[]> {
  return loadData<Order[]>(STORAGE_KEYS.ORDERS, INITIAL_ORDERS);
}

export async function getOrderById(id: string): Promise<Order | null> {
  const orders = await getOrders();
  return orders.find(o => o.id === id) || null;
}

export async function getOrdersByCustomer(customerId: string): Promise<Order[]> {
  const orders = await getOrders();
  return orders.filter(o => o.customerId === customerId).sort((a, b) => 
    new Date(b.placedAt).getTime() - new Date(a.placedAt).getTime()
  );
}

export async function getOrdersByRestaurant(restaurantId: string): Promise<Order[]> {
  const orders = await getOrders();
  return orders.filter(o => o.restaurantId === restaurantId).sort((a, b) => 
    new Date(b.placedAt).getTime() - new Date(a.placedAt).getTime()
  );
}

export async function getOrdersByStatus(status: OrderStatus): Promise<Order[]> {
  const orders = await getOrders();
  return orders.filter(o => o.status === status);
}

export async function createOrder(data: Omit<Order, 'id' | 'orderNumber' | 'placedAt'>): Promise<Order> {
  const orders = await getOrders();
  const orderNumber = `ORD-${1000 + orders.length + 1}`;
  const newOrder: Order = {
    ...data,
    id: `order-${Date.now()}`,
    orderNumber,
    placedAt: new Date().toISOString(),
  };
  orders.push(newOrder);
  await saveData(STORAGE_KEYS.ORDERS, orders);
  return newOrder;
}

export async function updateOrder(id: string, updates: Partial<Order>): Promise<Order | null> {
  const orders = await getOrders();
  const index = orders.findIndex(o => o.id === id);
  if (index === -1) return null;
  
  orders[index] = { ...orders[index], ...updates };
  await saveData(STORAGE_KEYS.ORDERS, orders);
  return orders[index];
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<Order | null> {
  const orders = await getOrders();
  const index = orders.findIndex(o => o.id === id);
  if (index === -1) return null;
  
  const updateData: Partial<Order> = { status };
  
  if (status === 'confirmed') {
    updateData.confirmedAt = new Date().toISOString();
  } else if (status === 'delivered') {
    updateData.deliveredAt = new Date().toISOString();
  } else if (status === 'cancelled') {
    updateData.cancelledAt = new Date().toISOString();
  }
  
  orders[index] = { ...orders[index], ...updateData };
  await saveData(STORAGE_KEYS.ORDERS, orders);
  return orders[index];
}

export async function cancelOrder(id: string, reason: string): Promise<Order | null> {
  const orders = await getOrders();
  const index = orders.findIndex(o => o.id === id);
  if (index === -1) return null;
  
  orders[index] = {
    ...orders[index],
    status: 'cancelled',
    cancelledAt: new Date().toISOString(),
    cancelReason: reason,
  };
  await saveData(STORAGE_KEYS.ORDERS, orders);
  return orders[index];
}

export async function deleteOrder(id: string): Promise<boolean> {
  const orders = await getOrders();
  const filtered = orders.filter(o => o.id !== id);
  if (filtered.length === orders.length) return false;
  
  await saveData(STORAGE_KEYS.ORDERS, filtered);
  return true;
}
