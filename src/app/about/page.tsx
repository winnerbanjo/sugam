'use client';

import React from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { BottomNav } from '@/components/layout/BottomNav';
import { Footer } from '@/components/layout/Footer';
import { useStore } from '@/context/StoreContext';
import { Store, ShieldCheck, Heart, Sparkles, Truck } from 'lucide-react';

export default function AboutPage() {
  const { store } = useStore();

  return (
    <div className="min-h-screen flex flex-col bg-sugam-bg text-sugam-text">
      <Header />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 w-full py-8 sm:py-12 space-y-8">
        <div className="text-center space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-sugam-orange">
            Our Department Store
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-sugam-plum tracking-tight">
            About SUGAM
          </h1>
          <p className="text-xs sm:text-sm text-sugam-muted max-w-xl mx-auto leading-relaxed">
            A busy, well-organised department store built for modern African retail and powered by Nile.
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-sugam-border/70 p-6 sm:p-10 space-y-6 text-sm text-sugam-text leading-relaxed">
          <p>
            <strong>SUGAM</strong> was designed around a single guiding principle: when shoppers step into a department store, they should immediately see what they can buy, how much it costs, and where to find it.
          </p>

          <p>
            Inspired by the search prominence, department navigation, and catalog density of world-class commerce platforms, SUGAM combines curated merchant collections with authoritative real-time inventory management.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-sugam-divider text-center">
            <div className="p-4 rounded-2xl bg-sugam-bg border border-sugam-divider space-y-2">
              <Store className="w-6 h-6 text-sugam-plum mx-auto" />
              <h3 className="font-bold text-sugam-plum text-xs uppercase tracking-wider">Multi-Department</h3>
              <p className="text-xs text-sugam-muted">Fashion, electronics, kitchenware, shoes and beauty essentials in one store.</p>
            </div>

            <div className="p-4 rounded-2xl bg-sugam-bg border border-sugam-divider space-y-2">
              <ShieldCheck className="w-6 h-6 text-sugam-orange mx-auto" />
              <h3 className="font-bold text-sugam-plum text-xs uppercase tracking-wider">Authoritative Pricing</h3>
              <p className="text-xs text-sugam-muted">Prices, stock, and promotional discounts are verified by Nile servers.</p>
            </div>

            <div className="p-4 rounded-2xl bg-sugam-bg border border-sugam-divider space-y-2">
              <Truck className="w-6 h-6 text-sugam-plum mx-auto" />
              <h3 className="font-bold text-sugam-plum text-xs uppercase tracking-wider">Nationwide Dispatch</h3>
              <p className="text-xs text-sugam-muted">Fast local fulfillment and direct courier shipping across all 36 states.</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <strong>Client Handover Note:</strong> The merchant may update this brand statement directly via the Nile Merchant Dashboard (<code>Settings &rarr; Store Profile</code>) and the storefront will reflect changes dynamically.
          </div>
        </div>
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
}
