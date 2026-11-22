'use client';

import React from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { BottomNav } from '@/components/layout/BottomNav';
import { Footer } from '@/components/layout/Footer';
import { ShieldCheck, AlertCircle } from 'lucide-react';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-sugam-bg text-sugam-text">
      <Header />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 w-full py-8 sm:py-12 space-y-8">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-100 text-black border border-neutral-200 text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Data Protection</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-black tracking-tight uppercase">
            Privacy Policy
          </h1>
          <p className="text-xs sm:text-sm text-sugam-muted max-w-lg mx-auto">
            How SUGAM collects, uses, and safeguards your customer and order data under Nigerian data protection laws (NDPR).
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-sugam-border/70 p-6 sm:p-10 space-y-6 text-sm text-sugam-text leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-base font-bold text-sugam-plum">1. Information We Collect</h2>
            <p className="text-xs sm:text-sm text-sugam-muted leading-relaxed">
              We collect your name, email address, telephone number, and physical delivery address when you place an order or sign in via email OTP. Payment card numbers and CVV codes are processed directly by connected payment gateways (e.g. Paystack) through PCI-DSS certified channels and are never stored on SUGAM storefront servers.
            </p>
          </section>

          <section className="space-y-3 pt-4 border-t border-sugam-divider">
            <h2 className="text-base font-bold text-sugam-plum">2. Use of Information</h2>
            <p className="text-xs sm:text-sm text-sugam-muted leading-relaxed">
              Your information is strictly used for fulfilling orders, courier dispatch, notifying you of delivery status updates, customer service communication, and verifying product reviews.
            </p>
          </section>

          <section className="space-y-3 pt-4 border-t border-sugam-divider">
            <h2 className="text-base font-bold text-sugam-plum">3. Nile Storefront Data Governance</h2>
            <p className="text-xs sm:text-sm text-sugam-muted leading-relaxed">
              SUGAM operates on the Nile commerce infrastructure (`https://api.nile.ng`). Catalog data, customer orders, and cart handles are maintained within secure server-side databases protected by API token scoping.
            </p>
          </section>

          {/* Handover Notice */}
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Client Handover Item &mdash; Legal Review</span>
            </p>
            <p className="text-amber-800">
              Please have corporate legal counsel confirm registered legal entity details, Data Protection Officer contact, and any specific cookie consent policies prior to public advertising.
            </p>
          </div>
        </div>
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
}
