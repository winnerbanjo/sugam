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
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    async function loadStore() {
      try {
        const [statusData, storeData] = await Promise.all([
          nile.getStoreStatus(),
          nile.getStore(),
        ]);
        if (!statusData.livemode) {
          throw new Error('Nile did not confirm that this storefront is using live mode.');
        }
        setStatus(statusData);
        setStore(storeData);
      } catch (err) {
        console.error('Failed to load store data:', err);
        setLoadError(
          err instanceof Error ? err.message : (err as { message?: string })?.message || 'Could not connect to Nile.'
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadStore();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-sugam-bg flex items-center justify-center p-6 text-center">
        <div>
          <div className="w-10 h-10 border-4 border-sugam-plum/20 border-t-sugam-plum rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm font-semibold text-sugam-text">Connecting to Nile…</p>
        </div>
      </div>
    );
  }

  if (loadError || !status || !store) {
    return (
      <div className="min-h-screen bg-sugam-bg flex items-center justify-center p-6 text-center">
        <div className="max-w-md bg-white rounded-2xl p-8 border border-sugam-border shadow-sm">
          <AlertTriangle className="w-8 h-8 text-amber-600 mx-auto mb-3" />
          <h1 className="text-lg font-bold text-sugam-text">Store data unavailable</h1>
          <p className="text-sm text-sugam-muted mt-2">{loadError || 'Nile did not return live store data.'}</p>
          <p className="text-xs text-sugam-muted mt-3">Check the live Nile API key, store status, and allowed origins.</p>
        </div>
      </div>
    );
  }

  // Handle Paused or Unavailable Storefront
  if (!isLoading && status && status.state !== 'active') {
    const isPaused = status.state === 'paused';
    const storeInfo = status.store;

    return (
      <div className="min-h-screen bg-sugam-bg flex flex-col justify-between p-6 text-sugam-text">
        <header className="max-w-md mx-auto w-full pt-12 text-center">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full overflow-hidden bg-black ring-1 ring-neutral-800 flex items-center justify-center shrink-0">
              {storeInfo.logo ? <img src={storeInfo.logo} alt={storeInfo.name} className="w-full h-full object-cover" /> : <Store className="w-5 h-5" />}
            </div>
            <span className="text-2xl font-black tracking-[0.2em] text-black uppercase">SUGAM</span>
          </div>
        </header>

        <main className="max-w-md mx-auto w-full bg-white rounded-2xl p-8 border border-neutral-200 shadow-sm text-center">
          <div className="w-16 h-16 rounded-full bg-neutral-100 text-black border border-neutral-200 flex items-center justify-center mx-auto mb-6">
            {isPaused ? <Clock className="w-8 h-8" /> : <AlertTriangle className="w-8 h-8 text-black" />}
          </div>

          <h1 className="text-2xl font-black text-black uppercase tracking-tight mb-3">
            {isPaused ? 'We are Temporarily Closed' : 'Store Currently Unavailable'}
          </h1>

          <p className="text-neutral-500 mb-6 leading-relaxed text-sm">
            {status.message || (isPaused 
              ? 'Our storefront is temporarily closed while the merchant updates catalog inventory and prepares new arrivals.'
              : 'This store is currently unavailable. Please check back shortly or reach out to our team.')}
          </p>

          {storeInfo.notice && (
            <div className="bg-neutral-50 rounded-xl p-4 mb-6 border border-neutral-200 text-sm text-left">
              <span className="font-bold text-xs uppercase tracking-wider text-black block mb-1">
                Merchant Notice
              </span>
              <p className="text-black font-medium">{storeInfo.notice}</p>
            </div>
          )}

          <div className="space-y-3 pt-2 text-sm border-t border-neutral-200">
            {storeInfo.phone && (
              <a
                href={`tel:${storeInfo.phone}`}
                className="flex items-center justify-center gap-2 p-3 rounded-xl border border-neutral-200 hover:bg-neutral-50 transition-colors font-medium text-black"
              >
                <Phone className="w-4 h-4 text-black" />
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

  const currency = store.currency?.base || 'NGN';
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
