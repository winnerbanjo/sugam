'use client';

import React from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { BottomNav } from '@/components/layout/BottomNav';
import { Footer } from '@/components/layout/Footer';
import { useStore } from '@/context/StoreContext';
import { formatMoney } from '@/lib/nile/config';
import { Truck, Clock, ShieldCheck, AlertCircle } from 'lucide-react';

export default function DeliveryPage() {
  const { store, currency } = useStore();
  const shipping = store?.settings?.shipping;
  const freeThreshold = shipping?.freeShippingThreshold;
  const standardFee = shipping?.defaultShippingFee;

  return (
    <div className="min-h-screen flex flex-col bg-sugam-bg text-sugam-text">
      <Header />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 w-full py-8 sm:py-12 space-y-8">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-100 text-black border border-neutral-200 text-xs font-bold uppercase tracking-wider">
            <Truck className="w-3.5 h-3.5" />
            <span>Fulfillment Policy</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-black tracking-tight uppercase">
            Delivery & Shipping Information
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 max-w-lg mx-auto">
            Everything you need to know about dispatch timelines, shipping fees, and courier handling.
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-neutral-200 p-6 sm:p-10 space-y-6 text-sm text-sugam-text leading-relaxed">
          <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase text-neutral-500 block mb-1">
                Active Shipping Rule
              </span>
              {shipping ? (
                <>
                  <p className="text-sm font-bold text-black">
                    {freeThreshold != null ? `Free delivery on orders of ${formatMoney(freeThreshold, currency)} and above.` : 'Free delivery threshold is not set.'}
                  </p>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    {shipping.feeActive && standardFee !== undefined ? `Standard delivery rate: ${formatMoney(standardFee, currency)}.` : shipping.feeActive ? 'Standard delivery rate is not configured.' : 'Delivery fees are disabled by the store.'}
                  </p>
                </>
              ) : (
                <p className="text-sm font-bold text-black">Shipping rules are not available from Nile.</p>
              )}
            </div>
            <Link
              href="/search"
              className="px-4 py-2 rounded-xl bg-black text-white text-xs font-bold text-center shrink-0 hover:bg-neutral-800"
            >
              Shop Qualifying Items
            </Link>
          </div>

          <section className="space-y-3">
            <h2 className="text-base font-bold text-black flex items-center gap-2 uppercase tracking-tight">
              <Clock className="w-4 h-4 text-black" />
              <span>Dispatch & Delivery Schedules</span>
            </h2>
            <ul className="space-y-2 text-xs sm:text-sm list-disc pl-5 text-neutral-500">
              <li>Delivery timing depends on the merchant&apos;s fulfillment rules and the destination supplied at checkout.</li>
              <li>Any available shipping price and free delivery threshold shown here come from the live Nile store configuration.</li>
            </ul>
          </section>

          <section className="space-y-3 pt-4 border-t border-sugam-divider">
            <h2 className="text-base font-bold text-black flex items-center gap-2 uppercase tracking-tight">
              <ShieldCheck className="w-4 h-4 text-black" />
              <span>Order Tracking</span>
            </h2>
            <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed">
              Once an order is created and paid, you can view its authoritative fulfillment and payment status at any time in your{' '}
              <Link href="/account" className="text-black font-bold hover:underline">
                Customer Account
              </Link>
              . You will also receive dispatch SMS or email confirmations from the courier.
            </p>
          </section>

          {/* Handover Notice */}
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Nile Shipping Configuration</span>
            </p>
            <p className="text-amber-800">
              If this store needs location-specific delivery rates, configure shipping zones in Nile before accepting checkout orders.
            </p>
          </div>
        </div>
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
}
