import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '../utils/types';
import { authenticateUser, createUser } from '../api/users';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (userData: Omit<User, 'id' | 'createdAt'>) => Promise<boolean>;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: false,
  error: null,

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const user = await authenticateUser(email, password);
      if (user) {
        await AsyncStorage.setItem('@halal_eats/current_user', JSON.stringify(user));
        set({ user, isLoading: false });
        return true;
      } else {
        set({ error: 'Invalid email or password', isLoading: false });
        return false;
      }
    } catch (err) {
      console.error('Login error:', err);
      set({ error: 'Login failed. Please try again.', isLoading: false });
      return false;
    }
  },

  signup: async (userData) => {
    set({ isLoading: true, error: null });
    try {
      const newUser = await createUser(userData);
      await AsyncStorage.setItem('@halal_eats/current_user', JSON.stringify(newUser));
      set({ user: newUser, isLoading: false });
      return true;
    } catch (err) {
      console.error('Signup error:', err);
      set({ error: 'Signup failed. Please try again.', isLoading: false });
      return false;
    }
  },

  logout: async () => {
    await AsyncStorage.removeItem('@halal_eats/current_user');
    set({ user: null, error: null });
  },

  loadUser: async () => {
    set({ isLoading: true });
    try {
      const stored = await AsyncStorage.getItem('@halal_eats/current_user');
      if (stored) {
        const user = JSON.parse(stored);
        set({ user, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch (err) {
      console.error('Load user error:', err);
      set({ isLoading: false });
    }
  },

  clearError: () => set({ error: null }),
}));
