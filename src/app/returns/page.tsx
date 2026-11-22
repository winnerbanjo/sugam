'use client';

import React from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { BottomNav } from '@/components/layout/BottomNav';
import { Footer } from '@/components/layout/Footer';
import { RotateCcw, CheckCircle, AlertCircle, Phone } from 'lucide-react';

export default function ReturnsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-sugam-bg text-sugam-text">
      <Header />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 w-full py-8 sm:py-12 space-y-8">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-100 text-black border border-neutral-200 text-xs font-bold uppercase tracking-wider">
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Customer Protection</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-black tracking-tight uppercase">
            Returns, Exchanges & Refunds
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 max-w-lg mx-auto">
            Our straightforward department store policy to ensure you shop with peace of mind.
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-neutral-200 p-6 sm:p-10 space-y-6 text-sm text-sugam-text leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-base font-bold text-black uppercase tracking-tight">7-Day Return Guarantee</h2>
            <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed">
              If an item does not fit or arrives damaged, you may request an exchange or refund within <strong>7 days</strong> of delivery. Items must be unworn, undamaged, and returned in their original packaging with all tags attached.
            </p>
          </section>

          <section className="space-y-3 pt-4 border-t border-sugam-divider">
            <h2 className="text-base font-bold text-black uppercase tracking-tight">Non-Returnable Items</h2>
            <ul className="space-y-2 text-xs sm:text-sm list-disc pl-5 text-neutral-500">
              <li>Customised or engraved merchandise (e.g. initials or personalised monograms).</li>
              <li>Opened beauty products, skincare serums, or fragrances where safety seals are broken.</li>
              <li>Intimate apparel and undergarments for health and hygiene regulations.</li>
            </ul>
          </section>

          <section className="space-y-3 pt-4 border-t border-sugam-divider">
            <h2 className="text-base font-bold text-black uppercase tracking-tight">How to Start a Return</h2>
            <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed">
              Contact our support team via{' '}
              <Link href="/contact" className="text-black font-bold hover:underline">
                WhatsApp or Phone
              </Link>{' '}
              with your numeric Order ID and photos of the item. Our logistics team will schedule a courier pickup or provide drop-off instructions at our Lagos store.
            </p>
          </section>

          {/* Handover Notice */}
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Client Handover Item &mdash; Approved Refund Copy</span>
            </p>
            <p className="text-amber-800">
              Merchant may substitute specific return window terms (e.g., 14 days, store credit options) to match internal company bylaws before public launch.
            </p>
          </div>
        </div>
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
}
