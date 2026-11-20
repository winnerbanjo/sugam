'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Cart, CartItem } from '@/types/nile';
import { nile } from '@/lib/nile/client';

const CART_STORAGE_KEY = 'sugam_anonymous_cart_id';

interface CartContextType {
  cart: Cart | null;
  cartId: string | null;
  itemCount: number;
  isLoading: boolean;
  isUpdating: boolean;
  reconcileNotice: string | null;
  addToCart: (params: {
    productId: string;
    quantity: number;
    isVariant?: boolean;
    variantId?: string | null;
    customizationData?: Record<string, string> | null;
  }) => Promise<{ success: boolean; error?: string }>;
  updateQuantity: (params: {
    productId: string;
    quantity: number;
    isVariant?: boolean;
    variantId?: string | null;
  }) => Promise<void>;
  removeItem: (productId: string, variantId?: string | null) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
  dismissReconcileNotice: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [cartId, setCartId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [reconcileNotice, setReconcileNotice] = useState<string | null>(null);

  // Initialize cart on mount
  useEffect(() => {
    let savedCartId: string | null = null;
    if (typeof window !== 'undefined') {
      savedCartId = localStorage.getItem(CART_STORAGE_KEY);
    }

    async function initCart() {
      setIsLoading(true);
      try {
        const fetchedCart = await nile.getCart(savedCartId);
        setCart(fetchedCart);
        setCartId(fetchedCart.cartId);
        if (typeof window !== 'undefined' && fetchedCart.cartId) {
          localStorage.setItem(CART_STORAGE_KEY, fetchedCart.cartId);
        }
      } catch (err: any) {
        console.error('Failed to init cart with Nile:', err);
        // If existing cart was stale or from another store, create fresh
        if (typeof window !== 'undefined') {
          localStorage.removeItem(CART_STORAGE_KEY);
        }
        try {
          const freshCart = await nile.getCart(null);
          setCart(freshCart);
          setCartId(freshCart.cartId);
          if (typeof window !== 'undefined' && freshCart.cartId) {
            localStorage.setItem(CART_STORAGE_KEY, freshCart.cartId);
          }
        } catch (innerErr) {
          console.error('Failed to provision fallback cart:', innerErr);
        }
      } finally {
        setIsLoading(false);
      }
    }

    initCart();
  }, []);

  const refreshCart = useCallback(async () => {
    if (!cartId) return;
    try {
      const refreshed = await nile.getCart(cartId);
      // Reconcile checks: notice if totals or item prices changed
      if (cart && cart.total !== refreshed.total) {
        setReconcileNotice('Your cart was updated to match current catalog prices and availability.');
      }
      setCart(refreshed);
    } catch (err) {
      console.error('Failed to refresh cart:', err);
    }
  }, [cartId, cart]);

  const addToCart = useCallback(
    async (params: {
      productId: string;
      quantity: number;
      isVariant?: boolean;
      variantId?: string | null;
      customizationData?: Record<string, string> | null;
    }): Promise<{ success: boolean; error?: string }> => {
      if (isUpdating) return { success: false, error: 'Request in progress' };
      setIsUpdating(true);

      try {
        const result = await nile.addCartItem(cartId, params);
        setCart(result.cart);
        if (!cartId && result.cart.cartId) {
          setCartId(result.cart.cartId);
          if (typeof window !== 'undefined') {
            localStorage.setItem(CART_STORAGE_KEY, result.cart.cartId);
          }
        }
        return { success: true };
      } catch (err: any) {
        const msg = err.message || 'Could not add item to cart.';
        return { success: false, error: msg };
      } finally {
        setIsUpdating(false);
      }
    },
    [cartId, isUpdating]
  );

  const updateQuantity = useCallback(
    async (params: {
      productId: string;
      quantity: number;
      isVariant?: boolean;
      variantId?: string | null;
    }) => {
      if (!cartId || isUpdating) return;
      setIsUpdating(true);
      try {
        const updated = await nile.updateCartItem(cartId, params);
        setCart(updated);
      } catch (err: any) {
        console.error('Failed to update line quantity:', err);
        setReconcileNotice(err.message || 'Could not adjust item quantity.');
      } finally {
        setIsUpdating(false);
      }
    },
    [cartId, isUpdating]
  );

  const removeItem = useCallback(
    async (productId: string, variantId?: string | null) => {
      if (!cartId || isUpdating) return;
      setIsUpdating(true);
      try {
        const updated = await nile.removeCartItem(cartId, productId, variantId);
        setCart(updated);
      } catch (err: any) {
        console.error('Failed to remove cart line:', err);
      } finally {
        setIsUpdating(false);
      }
    },
    [cartId, isUpdating]
  );

  const clearCart = useCallback(async () => {
    if (!cartId) return;
    setIsUpdating(true);
    try {
      const cleared = await nile.clearCart(cartId);
      setCart(cleared);
    } catch (err) {
      console.error('Failed to clear cart:', err);
    } finally {
      setIsUpdating(false);
    }
  }, [cartId]);

  const dismissReconcileNotice = () => setReconcileNotice(null);

  // Compute total item count
  const itemCount = cart?.items?.reduce((sum, line) => sum + line.quantity, 0) || 0;

  return (
    <CartContext.Provider
      value={{
        cart,
        cartId,
        itemCount,
        isLoading,
        isUpdating,
        reconcileNotice,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        refreshCart,
        dismissReconcileNotice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
