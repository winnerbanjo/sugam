'use client';

import React, { ReactNode } from 'react';
import { StoreProvider } from '@/context/StoreContext';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <StoreProvider>
      <AuthProvider>
        <CartProvider>{children}</CartProvider>
      </AuthProvider>
    </StoreProvider>
  );
}
