'use client';

import React from 'react';
import Link from 'next/link';
import { useStore } from '@/context/StoreContext';
import {
  Phone,
  Mail,
  MapPin,
  ShieldCheck,
  Truck,
  RotateCcw,
  CreditCard,
  MessageCircle,
} from 'lucide-react';

export function Footer() {
  const { store } = useStore();
  const contact = store?.contact;
  const socials = store?.socials;
  const whatsappUrl = socials?.whatsappLink || (socials?.whatsappPhone ? `https://wa.me/${socials.whatsappPhone.replace(/[^0-9]/g, '')}` : null);

  return (
    <footer className="bg-sugam-card border-t border-sugam-divider text-sugam-text mt-12">
      {/* Service Guarantees Ticker */}
      <div className="border-b border-sugam-divider bg-sugam-bg/60 py-6 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 text-center md:text-left">
          <div className="flex items-center gap-3 justify-center md:justify-start">
            <div className="w-10 h-10 rounded-full bg-neutral-100 text-black border border-neutral-200 flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-black uppercase tracking-wider">Fast Dispatch</p>
              <p className="text-xs text-neutral-500">Direct to your doorstep nationwide</p>
            </div>
          </div>

          <div className="flex items-center gap-3 justify-center md:justify-start">
            <div className="w-10 h-10 rounded-full bg-neutral-100 text-black border border-neutral-200 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-black uppercase tracking-wider">Original Goods</p>
              <p className="text-xs text-neutral-500">100% authentic curated inventory</p>
            </div>
          </div>

          <div className="flex items-center gap-3 justify-center md:justify-start">
            <div className="w-10 h-10 rounded-full bg-neutral-100 text-black border border-neutral-200 flex items-center justify-center shrink-0">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-black uppercase tracking-wider">Easy Returns</p>
              <p className="text-xs text-neutral-500">Clear refund & replacement policy</p>
            </div>
          </div>

          <div className="flex items-center gap-3 justify-center md:justify-start">
            <div className="w-10 h-10 rounded-full bg-neutral-100 text-black border border-neutral-200 flex items-center justify-center shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-black uppercase tracking-wider">Secure Payment</p>
              <p className="text-xs text-neutral-500">Authorised bank cards & transfers</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="relative w-9 h-9 rounded-full overflow-hidden bg-black ring-1 ring-neutral-800 flex items-center justify-center shrink-0 shadow-sm">
                <img
                  src="/images/logo.jpg"
                  alt="SUGAM"
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-xl font-black tracking-[0.2em] text-black uppercase leading-none">
                SUGAM
              </span>
            </Link>
            <p className="text-xs text-sugam-muted leading-relaxed">
              {store?.about || 'Your busy, well-organised department store. Discover thousands of curated finds across fashion, electronics, home essentials and beauty.'}
            </p>
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat on WhatsApp</span>
              </a>
            )}
          </div>

          {/* Quick Departments */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-sugam-plum mb-3">
              Departments
            </h3>
            <ul className="space-y-2 text-xs text-sugam-muted">
              <li>
                <Link href="/categories" className="hover:text-black transition-colors">
                  All Categories
                </Link>
              </li>
              <li>
                <Link href="/search?sortBy=topSellers" className="hover:text-black transition-colors">
                  Best Sellers
                </Link>
              </li>
              <li>
                <Link href="/search?sortBy=newest" className="hover:text-black transition-colors">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link href="/search?is_featured=true" className="hover:text-black transition-colors">
                  Featured Finds
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Support & Policies */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-sugam-plum mb-3">
              Customer Support
            </h3>
            <ul className="space-y-2 text-xs text-sugam-muted">
              <li>
                <Link href="/account" className="hover:text-black transition-colors">
                  Track Order / Order History
                </Link>
              </li>
              <li>
                <Link href="/delivery" className="hover:text-black transition-colors">
                  Delivery Information
                </Link>
              </li>
              <li>
                <Link href="/returns" className="hover:text-black transition-colors">
                  Returns & Refunds
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-black transition-colors">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-black transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-black transition-colors">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-sugam-plum mb-3">
              Store Contact
            </h3>
            <div className="space-y-2.5 text-xs text-sugam-muted">
              {contact?.address && (
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-neutral-800 shrink-0 mt-0.5" />
                  <span>
                    {contact.address}, {contact.city}, {contact.state}
                  </span>
                </div>
              )}
              {contact?.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-neutral-800 shrink-0" />
                  <a href={`tel:${contact.phone}`} className="hover:text-black">
                    {contact.phone}
                  </a>
                </div>
              )}
              {contact?.email && (
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-neutral-800 shrink-0" />
                  <a href={`mailto:${contact.email}`} className="hover:text-black">
                    {contact.email}
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Notice */}
        <div className="mt-12 pt-6 border-t border-sugam-divider flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-sugam-muted">
          <p>© {new Date().getFullYear()} SUGAM. Connected to Nile Commerce Engine.</p>
          <div className="flex items-center gap-4">
            <Link href="/about" className="hover:text-sugam-text">
              About SUGAM
            </Link>
            <Link href="/privacy" className="hover:text-sugam-text">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-sugam-text">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
