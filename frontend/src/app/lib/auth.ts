import { User } from './types';
import { getCurrentUser, setCurrentUser, getUserById } from './storage';

export const login = (userId: string): User | null => {
  const user = getUserById(userId);
  if (user && user.is_active) {
    setCurrentUser(user);
    return user;
  }
  return null;
};

export const logout = (): void => {
  setCurrentUser(null);
};

export const getAuthUser = (): User | null => {
  return getCurrentUser();
};

export const isAuthenticated = (): boolean => {
  return getCurrentUser() !== null;
};

export const isAdmin = (): boolean => {
  const user = getCurrentUser();
  return user?.role === 'admin';
};

export const checkAccess = (userId: string, resourceOwnerId: string): boolean => {
  const user = getCurrentUser();
  if (!user) return false;
  if (user.role === 'admin') return true;
  return user.id === resourceOwnerId;
};
