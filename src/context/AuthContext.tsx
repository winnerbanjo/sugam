'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { CustomerProfile, CustomerOrder } from '@/types/nile';
import { nile } from '@/lib/nile/client';

const TOKEN_KEY = 'sugam_customer_access_token';
const REFRESH_TOKEN_KEY = 'sugam_customer_refresh_token';

interface AuthContextType {
  customer: CustomerProfile | null;
  orders: CustomerOrder[];
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  sendOtp: (email: string) => Promise<{ success: boolean; message: string }>;
  verifyOtp: (email: string, otp: string) => Promise<{ success: boolean; error?: string }>;
  signOut: () => void;
  refreshOrders: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchProfileAndOrders = useCallback(async (authToken: string) => {
    try {
      const [profileData, ordersData] = await Promise.all([
        nile.getCustomerProfile(authToken),
        nile.getCustomerOrders(authToken),
      ]);
      setCustomer(profileData);
      setOrders(ordersData);
    } catch (err: any) {
      console.warn('Session expired or invalid token:', err);
      // Clean up expired session
      if (typeof window !== 'undefined') {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(REFRESH_TOKEN_KEY);
      }
      setToken(null);
      setCustomer(null);
      setOrders([]);
    }
  }, []);

  // Hydrate on mount
  useEffect(() => {
    let savedToken: string | null = null;
    if (typeof window !== 'undefined') {
      savedToken = localStorage.getItem(TOKEN_KEY);
    }

    if (savedToken) {
      setToken(savedToken);
      fetchProfileAndOrders(savedToken).finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, [fetchProfileAndOrders]);

  const sendOtp = async (email: string) => {
    return nile.sendOtp(email);
  };

  const verifyOtp = async (email: string, otp: string) => {
    try {
      const { accessToken, refreshToken } = await nile.verifyOtp(email, otp);
      setToken(accessToken);
      if (typeof window !== 'undefined') {
        localStorage.setItem(TOKEN_KEY, accessToken);
        if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
      }
      await fetchProfileAndOrders(accessToken);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Verification failed. Please check the code.' };
    }
  };

  const signOut = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(REFRESH_TOKEN_KEY);
    }
    setToken(null);
    setCustomer(null);
    setOrders([]);
  };

  const refreshOrders = async () => {
    if (!token) return;
    try {
      const freshOrders = await nile.getCustomerOrders(token);
      setOrders(freshOrders);
    } catch (err) {
      console.error('Failed to refresh orders:', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        customer,
        orders,
        token,
        isAuthenticated: Boolean(token && customer),
        isLoading,
        sendOtp,
        verifyOtp,
        signOut,
        refreshOrders,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
