'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { StoreStatusResponse, StoreResponseObject } from '@/types/nile';
import { nile } from '@/lib/nile/client';
import Link from 'next/link';
import { Store, Phone, Mail, Clock, AlertTriangle } from 'lucide-react';

interface StoreContextType {
  store: StoreResponseObject | null;
  status: StoreStatusResponse | null;
  isLoading: boolean;
  currency: string;
  storeNotice: string | null;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<StoreResponseObject | null>(null);
  const [status, setStatus] = useState<StoreStatusResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadStore() {
      try {
        const [statusData, storeData] = await Promise.all([
          nile.getStoreStatus(),
          nile.getStore(),
        ]);
        setStatus(statusData);
        setStore(storeData);
      } catch (err) {
        console.error('Failed to load store data:', err);
      } finally {
        setIsLoading(false);
      }
    }

    loadStore();
  }, []);

  // Handle Paused or Unavailable Storefront
  if (!isLoading && status && status.state !== 'active') {
    const isPaused = status.state === 'paused';
    const storeInfo = status.store;

    return (
      <div className="min-h-screen bg-sugam-bg flex flex-col justify-between p-6 text-sugam-text">
        <header className="max-w-md mx-auto w-full pt-12 text-center">
          <div className="inline-flex items-center gap-2 mb-4">
            <span className="text-3xl font-black tracking-tight text-sugam-plum uppercase">SUGAM</span>
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-sugam-orange/15 text-sugam-orange uppercase tracking-wider">
              {storeInfo.name}
            </span>
          </div>
        </header>

        <main className="max-w-md mx-auto w-full bg-white rounded-2xl p-8 border border-sugam-border/60 shadow-sm text-center">
          <div className="w-16 h-16 rounded-full bg-sugam-orange/10 text-sugam-orange flex items-center justify-center mx-auto mb-6">
            {isPaused ? <Clock className="w-8 h-8" /> : <AlertTriangle className="w-8 h-8 text-amber-500" />}
          </div>

          <h1 className="text-2xl font-bold text-sugam-plum mb-3">
            {isPaused ? 'We are Temporarily Closed' : 'Store Currently Unavailable'}
          </h1>

          <p className="text-sugam-muted mb-6 leading-relaxed">
            {status.message || (isPaused 
              ? 'Our storefront is temporarily closed while the merchant updates catalog inventory and prepares new arrivals.'
              : 'This store is currently unavailable. Please check back shortly or reach out to our team.')}
          </p>

          {storeInfo.notice && (
            <div className="bg-sugam-bg rounded-xl p-4 mb-6 border border-sugam-divider text-sm text-left">
              <span className="font-bold text-xs uppercase tracking-wider text-sugam-orange block mb-1">
                Merchant Notice
              </span>
              <p className="text-sugam-text font-medium">{storeInfo.notice}</p>
            </div>
          )}

          <div className="space-y-3 pt-2 text-sm border-t border-sugam-divider">
            {storeInfo.phone && (
              <a
                href={`tel:${storeInfo.phone}`}
                className="flex items-center justify-center gap-2 p-3 rounded-xl border border-sugam-border hover:bg-sugam-bg transition-colors font-medium"
              >
                <Phone className="w-4 h-4 text-sugam-orange" />
                <span>Call {storeInfo.phone}</span>
              </a>
            )}

            {storeInfo.email && (
              <a
                href={`mailto:${storeInfo.email}`}
                className="flex items-center justify-center gap-2 p-3 rounded-xl border border-sugam-border hover:bg-sugam-bg transition-colors font-medium"
              >
                <Mail className="w-4 h-4 text-sugam-plum" />
                <span>Email {storeInfo.email}</span>
              </a>
            )}

            {storeInfo.whatsappPhone && (
              <a
                href={`https://wa.me/${storeInfo.whatsappPhone.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 p-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition-colors"
              >
                <span>Chat with us on WhatsApp</span>
              </a>
            )}
          </div>
        </main>

        <footer className="max-w-md mx-auto w-full pb-8 text-center text-xs text-sugam-muted">
          Powered by Nile Commerce Infrastructure • {new Date().getFullYear()} SUGAM
        </footer>
      </div>
    );
  }

  const currency = store?.currency?.base || 'NGN';
  const storeNotice = store?.settings?.storeNotice || status?.store?.notice || null;

  return (
    <StoreContext.Provider
      value={{
        store,
        status,
        isLoading,
        currency,
        storeNotice,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
}
