import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../services/api';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: true,

      // Initialize auth state
      initialize: async () => {
        const token = get().accessToken;
        if (!token) {
          set({ isLoading: false });
          return;
        }

        try {
          const response = await api.get('/auth/me');
          set({
            user: response.data.data.user,
            isAuthenticated: true,
            isLoading: false
          });
        } catch (error) {
          // Token invalid, clear auth state
          set({
            user: null,
            accessToken: null,
            isAuthenticated: false,
            isLoading: false
          });
        }
      },

      // Login
      login: async (email, password) => {
        const response = await api.post('/auth/login', { email, password });
        const { user, accessToken } = response.data.data;
        
        set({
          user,
          accessToken,
          isAuthenticated: true
        });
        
        return response.data;
      },

      // Register
      register: async (email, password, name) => {
        const response = await api.post('/auth/register', { email, password, name });
        const { user, accessToken } = response.data.data;
        
        set({
          user,
          accessToken,
          isAuthenticated: true
        });
        
        return response.data;
      },

      // Logout
      logout: async () => {
        try {
          await api.post('/auth/logout');
        } catch (error) {
          // Ignore logout errors
        }
        
        set({
          user: null,
          accessToken: null,
          isAuthenticated: false
        });
      },

      // Update user data
      updateUser: (userData) => {
        set((state) => ({
          user: { ...state.user, ...userData }
        }));
      },

      // Refresh user data from API
      refreshUser: async () => {
        try {
          const response = await api.get('/auth/me');
          set({ user: response.data.data.user });
        } catch (error) {
          console.error('Failed to refresh user:', error);
        }
      }
    }),
    {
      name: 'instantlink-auth',
      partialize: (state) => ({
        accessToken: state.accessToken
      })
    }
  )
);

// Initialize auth on app load
useAuthStore.getState().initialize();
