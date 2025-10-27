import { create } from 'zustand';
import { CartItem, Restaurant } from '../utils/types';

interface CartState {
  items: CartItem[];
  restaurant: Restaurant | null;
  addItem: (item: CartItem, restaurant?: Restaurant) => void;
  removeItem: (menuItemId: string) => void;
  updateQuantity: (menuItemId: string, quantity: number) => void;
  clearCart: () => void;
  getSubtotal: () => number;
  getCartTotal: () => number;
  getItemCount: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  restaurant: null,

  addItem: (item, restaurant) => {
    const { items, restaurant: currentRestaurant } = get();
    
    if (restaurant && currentRestaurant && currentRestaurant.id !== restaurant.id) {
      const shouldClear = true;
      if (shouldClear) {
        set({ items: [item], restaurant });
      }
      return;
    }

    const existingIndex = items.findIndex(
      i => i.menuItem.id === item.menuItem.id &&
      JSON.stringify(i.selectedOptions) === JSON.stringify(item.selectedOptions)
    );

    if (existingIndex >= 0) {
      const newItems = [...items];
      newItems[existingIndex].quantity += item.quantity;
      newItems[existingIndex].itemTotal = 
        newItems[existingIndex].quantity * 
        (newItems[existingIndex].menuItem.discountedPrice || newItems[existingIndex].menuItem.price);
      
      newItems[existingIndex].selectedOptions.forEach(group => {
        group.options.forEach(opt => {
          newItems[existingIndex].itemTotal += opt.price * newItems[existingIndex].quantity;
        });
      });

      set({ items: newItems });
    } else {
      set({ items: [...items, item], restaurant });
    }
  },

  removeItem: (menuItemId) => {
    const { items } = get();
    const newItems = items.filter(item => item.menuItem.id !== menuItemId);
    set({ 
      items: newItems,
      restaurant: newItems.length === 0 ? null : get().restaurant
    });
  },

  updateQuantity: (menuItemId, quantity) => {
    const { items } = get();
    if (quantity <= 0) {
      get().removeItem(menuItemId);
      return;
    }

    const newItems = items.map(item => {
      if (item.menuItem.id === menuItemId) {
        let itemTotal = quantity * (item.menuItem.discountedPrice || item.menuItem.price);
        item.selectedOptions.forEach(group => {
          group.options.forEach(opt => {
            itemTotal += opt.price * quantity;
          });
        });
        return { ...item, quantity, itemTotal };
      }
      return item;
    });

    set({ items: newItems });
  },

  clearCart: () => {
    set({ items: [], restaurant: null });
  },

  getSubtotal: () => {
    const { items } = get();
    return items.reduce((sum, item) => sum + item.itemTotal, 0);
  },

  getCartTotal: () => {
    return get().getSubtotal();
  },

  getItemCount: () => {
    const { items } = get();
    return items.reduce((sum, item) => sum + item.quantity, 0);
  },
}));
