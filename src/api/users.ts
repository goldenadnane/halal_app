import { User } from '../utils/types';
import { loadData, saveData, STORAGE_KEYS } from './storage';
import { INITIAL_USERS } from '../mock/data';

export async function getUsers(): Promise<User[]> {
  return loadData<User[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
}

export async function getUserById(id: string): Promise<User | null> {
  const users = await getUsers();
  return users.find(u => u.id === id) || null;
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const users = await getUsers();
  return users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
}

export async function createUser(userData: Omit<User, 'id' | 'createdAt'>): Promise<User> {
  const users = await getUsers();
  const newUser: User = {
    ...userData,
    id: `user-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  await saveData(STORAGE_KEYS.USERS, users);
  return newUser;
}

export async function updateUser(id: string, updates: Partial<User>): Promise<User | null> {
  const users = await getUsers();
  const index = users.findIndex(u => u.id === id);
  if (index === -1) return null;
  
  users[index] = { ...users[index], ...updates };
  await saveData(STORAGE_KEYS.USERS, users);
  return users[index];
}

export async function deleteUser(id: string): Promise<boolean> {
  const users = await getUsers();
  const filtered = users.filter(u => u.id !== id);
  if (filtered.length === users.length) return false;
  
  await saveData(STORAGE_KEYS.USERS, filtered);
  return true;
}

export async function authenticateUser(email: string, password: string): Promise<User | null> {
  const users = await getUsers();
  return users.find(u => 
    u.email.toLowerCase() === email.toLowerCase() && u.password === password
  ) || null;
}
