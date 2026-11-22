'use client';

import React from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { BottomNav } from '@/components/layout/BottomNav';
import { Footer } from '@/components/layout/Footer';
import { FileText, AlertCircle } from 'lucide-react';

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-sugam-bg text-sugam-text">
      <Header />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 w-full py-8 sm:py-12 space-y-8">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-100 text-black border border-neutral-200 text-xs font-bold uppercase tracking-wider">
            <FileText className="w-3.5 h-3.5" />
            <span>Customer Agreement</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-black tracking-tight uppercase">
            Terms of Service
          </h1>
          <p className="text-xs sm:text-sm text-sugam-muted max-w-lg mx-auto">
            Terms governing purchases, price authority, and account usage on the SUGAM storefront.
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-sugam-border/70 p-6 sm:p-10 space-y-6 text-sm text-sugam-text leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-base font-bold text-sugam-plum">1. Agreement to Terms</h2>
            <p className="text-xs sm:text-sm text-sugam-muted leading-relaxed">
              By accessing the SUGAM storefront or completing a purchase, you agree to be bound by these Terms of Service. If you disagree with any portion, please refrain from using the store.
            </p>
          </section>

          <section className="space-y-3 pt-4 border-t border-sugam-divider">
            <h2 className="text-base font-bold text-sugam-plum">2. Pricing & Catalog Authority</h2>
            <p className="text-xs sm:text-sm text-sugam-muted leading-relaxed">
              All prices, promotions, discount deadlines, and stock quantities are authoritative and verified directly by the Nile backend service. In the rare event of a pricing or stock disparity between cached display data and authoritative checkout computation, the authoritative amount provided by the API will be presented for customer review before final payment.
            </p>
          </section>

          <section className="space-y-3 pt-4 border-t border-sugam-divider">
            <h2 className="text-base font-bold text-sugam-plum">3. Orders and Payment</h2>
            <p className="text-xs sm:text-sm text-sugam-muted leading-relaxed">
              An order is only confirmed once trusted payment verification has been established by the connected payment provider. Browser redirects or client receipts alone are not sufficient proof of completed settlement.
            </p>
          </section>

          {/* Handover Notice */}
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Client Handover Item &mdash; Terms Finalization</span>
            </p>
            <p className="text-amber-800">
              Merchant can attach formal terms, dispute resolution jurisdiction (e.g. Lagos State, Nigeria), and liability caps as part of commercial launch checklist.
            </p>
          </div>
        </div>
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
}
