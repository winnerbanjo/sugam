'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { StoreStatusResponse, StoreResponseObject } from '@/types/nile';
import { nile } from '@/lib/nile/client';
import Link from 'next/link';
import { Store, Phone, Mail, Clock, AlertTriangle, ShoppingBag, Sparkles } from 'lucide-react';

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
      <div role="status" aria-live="polite" aria-busy="true" className="min-h-screen bg-[#f7f5f2] text-[#211c20]">
        <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-black">
              <img src="/images/logo.jpg" alt="" className="h-full w-full object-cover" />
            </div>
            <div>
              <div className="text-lg font-black tracking-[0.18em] text-black">SUGAM</div>
              <div className="text-[9px] font-bold uppercase tracking-[0.22em] text-neutral-400">Department Store</div>
            </div>
          </div>
          <div className="hidden items-center gap-2 rounded-full border border-emerald-200 bg-white px-3 py-1.5 sm:flex">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-800">Live catalogue</span>
          </div>
        </header>

        <main className="mx-auto grid min-h-[calc(100svh-88px)] max-w-7xl content-center gap-5 px-4 pb-10 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-7">
          <section className="relative flex min-h-[350px] flex-col justify-between overflow-hidden rounded-[28px] bg-[#271522] p-7 text-white shadow-xl shadow-[#401735]/10 sm:min-h-[420px] sm:p-10">
            <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute -right-2 -top-10 h-44 w-44 rounded-full border border-white/10" />
            <div className="relative">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white/75">
                <Sparkles className="h-3.5 w-3.5 text-[#ff8a5b]" />
                Just a moment
              </div>
              <h1 className="mt-8 max-w-xl text-4xl font-black leading-[1.02] tracking-tight sm:text-6xl">
                Good finds are <span className="text-[#ff8a5b]">on the way.</span>
              </h1>
              <p className="mt-5 max-w-md text-sm leading-6 text-white/65 sm:text-base">
                We’re bringing in the latest products, prices, and availability from the store.
              </p>
            </div>
            <div className="relative mt-10 max-w-md">
              <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-white/80">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#ff8a5b]" />
                Preparing your storefront
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/15">
                <div className="h-full w-2/5 animate-pulse rounded-full bg-[#ff8a5b]" />
              </div>
            </div>
            <ShoppingBag className="absolute bottom-10 right-8 hidden h-24 w-24 text-white/[0.07] sm:block" strokeWidth={1} />
          </section>

          <section aria-hidden="true" className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="col-span-2 flex min-h-16 items-center gap-3 rounded-2xl border border-black/5 bg-white p-4 shadow-sm">
              <div className="h-10 w-10 animate-pulse rounded-xl bg-[#f0ece9]" />
              <div className="flex-1 space-y-2">
                <div className="h-2.5 w-28 animate-pulse rounded-full bg-[#eee9e5]" />
                <div className="h-2 w-20 animate-pulse rounded-full bg-[#f3efec]" />
              </div>
              <div className="h-8 w-8 animate-pulse rounded-full bg-[#f6f3f0]" />
            </div>
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="overflow-hidden rounded-2xl border border-black/5 bg-white p-2.5 shadow-sm sm:p-3">
                <div className={`aspect-square animate-pulse rounded-xl ${item % 2 ? 'bg-[#eee9e5]' : 'bg-[#f1edeb]'}`} />
                <div className="mt-3 space-y-2 px-1 pb-1">
                  <div className="h-2.5 w-4/5 animate-pulse rounded-full bg-[#eee9e5]" />
                  <div className="h-2 w-2/5 animate-pulse rounded-full bg-[#f3efec]" />
                </div>
              </div>
            ))}
          </section>
        </main>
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
