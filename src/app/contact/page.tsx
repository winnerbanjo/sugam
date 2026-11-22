'use client';

import React from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { BottomNav } from '@/components/layout/BottomNav';
import { Footer } from '@/components/layout/Footer';
import { useStore } from '@/context/StoreContext';
import {
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  Clock,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';

export default function ContactPage() {
  const { store } = useStore();
  const contact = store?.contact;
  const socials = store?.socials;
  const whatsappUrl = socials?.whatsappLink || (socials?.whatsappPhone ? `https://wa.me/${socials.whatsappPhone.replace(/[^0-9]/g, '')}` : null);

  return (
    <div className="min-h-screen flex flex-col bg-sugam-bg text-sugam-text">
      <Header />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 w-full py-8 sm:py-12 space-y-8">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-100 text-black border border-neutral-200 text-xs font-bold uppercase tracking-wider">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Customer Assistance</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-black tracking-tight uppercase">
            Contact SUGAM Department Store
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 max-w-lg mx-auto">
            Need help with an order, size guidance, or corporate enquiries? Reach our merchant support team through any of the channels below.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          {/* WhatsApp Support */}
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white rounded-2xl border border-emerald-200 p-6 flex flex-col justify-between hover:shadow-md transition-shadow group"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <MessageCircle className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-black group-hover:text-emerald-700 transition-colors uppercase tracking-tight">
                    WhatsApp Direct Desk
                  </h2>
                  <p className="text-xs text-neutral-500 mt-1">
                    Fastest responses for order updates, delivery checks, and instant inquiries.
                  </p>
                </div>
              </div>
              <div className="pt-4 mt-4 border-t border-sugam-divider flex items-center justify-between text-xs font-bold text-emerald-700">
                <span>Start WhatsApp Chat</span>
                <ExternalLink className="w-4 h-4" />
              </div>
            </a>
          )}

          {/* Phone Call */}
          {contact?.phone && (
            <div className="bg-white rounded-2xl border border-neutral-200 p-6 flex flex-col justify-between hover:shadow-sm transition-shadow">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-neutral-100 text-black border border-neutral-200 flex items-center justify-center">
                  <Phone className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-black uppercase tracking-tight">Telephone Support</h2>
                  <p className="text-xs text-neutral-500 mt-1">
                    Available Monday to Saturday, 8:00 AM – 7:00 PM WAT.
                  </p>
                </div>
              </div>
              <div className="pt-4 mt-4 border-t border-sugam-divider">
                <a
                  href={`tel:${contact.phone}`}
                  className="text-xs font-bold text-black hover:underline"
                >
                  {contact.phone}
                </a>
              </div>
            </div>
          )}

          {/* Email Support */}
          {contact?.email && (
            <div className="bg-white rounded-2xl border border-neutral-200 p-6 flex flex-col justify-between hover:shadow-sm transition-shadow">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-neutral-100 text-black border border-neutral-200 flex items-center justify-center">
                  <Mail className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-black uppercase tracking-tight">Email Inquiries</h2>
                  <p className="text-xs text-neutral-500 mt-1">
                    Send detailed messages, wholesale questions, or invoice requests.
                  </p>
                </div>
              </div>
              <div className="pt-4 mt-4 border-t border-sugam-divider">
                <a
                  href={`mailto:${contact.email}`}
                  className="text-xs font-bold text-black hover:underline truncate block"
                >
                  {contact.email}
                </a>
              </div>
            </div>
          )}

          {/* Store Location */}
          {contact?.address && (
            <div className="bg-white rounded-2xl border border-sugam-border/70 p-6 flex flex-col justify-between hover:shadow-sm transition-shadow">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-sugam-bg text-sugam-plum flex items-center justify-center">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-sugam-plum">Main Store & Warehouse</h2>
                  <p className="text-xs text-sugam-muted mt-1">
                    Central dispatch center for all orders.
                  </p>
                </div>
              </div>
              <div className="pt-4 mt-4 border-t border-sugam-divider text-xs text-sugam-text font-medium">
                {contact.address}, {contact.city}, {contact.state}, {contact.country}
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
}
