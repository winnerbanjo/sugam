'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useStore } from '@/context/StoreContext';
import { Category } from '@/types/nile';
import { nile } from '@/lib/nile/client';
import {
  Search,
  ShoppingBag,
  User,
  Layers,
  Sparkles,
} from 'lucide-react';

export function Header() {
  const router = useRouter();
  const { itemCount } = useCart();
  const { isAuthenticated, customer } = useAuth();
  const { store } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);

  // Sync search input with URL params on client mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const q = params.get('q') || params.get('search') || '';
      setSearchQuery(q);
    }
  }, []);

  // Load categories for department navigation
  useEffect(() => {
    let mounted = true;
    nile.listCategories().then((cats) => {
      if (mounted) setCategories(cats);
    }).catch((err) => console.error('Could not load Nile departments for navigation:', err));
    return () => {
      mounted = false;
    };
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-sugam-divider shadow-xs">
      {/* Main Header Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-3 sm:gap-6">
          {/* Official Brand Logo & Wordmark */}
          <Link href="/" className="flex items-center gap-2.5 sm:gap-3 shrink-0 group">
            <div className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-full overflow-hidden bg-black ring-1 ring-neutral-800 flex items-center justify-center shrink-0 shadow-sm group-hover:ring-black transition-all">
              {store?.logo ? (
                <img src={store.logo} alt={store.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
              ) : (
                <span className="text-white text-[9px] font-black">{store?.name?.slice(0, 5) || 'STORE'}</span>
              )}
            </div>
            <div className="flex flex-col">
              <span className="text-xl sm:text-2xl font-black tracking-[0.2em] text-black uppercase leading-none">
                {store?.name || 'Store'}
              </span>
              <span className="text-[9px] font-bold uppercase tracking-[0.25em] text-neutral-400 mt-0.5">
                Department Store
              </span>
            </div>
          </Link>

          {/* Desktop Search Bar (Wide & Prominent in centre) */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden md:flex flex-1 max-w-2xl relative items-center"
          >
            <div className="relative w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search ${store?.name || 'store'} catalogue...`}
                className="w-full bg-sugam-bg hover:bg-white focus:bg-white text-sugam-text placeholder:text-sugam-muted/70 text-sm font-medium pl-11 pr-24 py-2.5 sm:py-3 rounded-full border border-sugam-border focus:border-sugam-plum focus:ring-2 focus:ring-sugam-plum/10 outline-none transition-all shadow-inner"
              />
              <Search className="w-5 h-5 text-sugam-muted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-sugam-plum hover:bg-sugam-plum-dark text-white text-xs font-bold uppercase tracking-wider px-5 py-2 rounded-full transition-colors flex items-center gap-1.5 shadow-sm"
              >
                Search
              </button>
            </div>
          </form>

          {/* Desktop Controls (Account, Cart) */}
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            {/* Account Link */}
            <Link
              href="/account"
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-sugam-text hover:bg-sugam-bg transition-colors"
              title={isAuthenticated ? 'Your Account' : 'Sign In'}
            >
              <div className="w-9 h-9 rounded-full bg-sugam-bg border border-sugam-border flex items-center justify-center text-sugam-plum">
                <User className="w-5 h-5" />
              </div>
              <div className="hidden xl:flex flex-col text-left">
                <span className="text-[11px] font-medium text-sugam-muted leading-tight">
                  {isAuthenticated ? 'Hello, ' + (customer?.fullName?.split(' ')[0] || 'Member') : 'Welcome'}
                </span>
                <span className="text-xs font-bold text-sugam-plum leading-tight">
                  {isAuthenticated ? 'Account & Orders' : 'Sign In / Register'}
                </span>
              </div>
            </Link>

            {/* Cart Button with Count Badge */}
            <Link
              href="/cart"
              className="relative flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-sugam-plum hover:bg-sugam-plum-dark text-white font-bold text-sm transition-all shadow-sm"
            >
              <div className="relative">
                <ShoppingBag className="w-5 h-5" />
                {itemCount > 0 && (
                  <span className="absolute -top-2.5 -right-2.5 bg-black text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center shadow-xs ring-2 ring-white">
                    {itemCount > 99 ? '99+' : itemCount}
                  </span>
                )}
              </div>
              <span className="hidden sm:inline">Cart</span>
            </Link>
          </div>
        </div>

        {/* Mobile Search Bar (Full-width near top) */}
        <div className="md:hidden pb-3">
          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search ${store?.name || 'store'}`}
              className="w-full bg-sugam-bg text-sugam-text placeholder:text-sugam-muted text-sm font-medium pl-10 pr-20 py-2.5 rounded-full border border-sugam-border focus:border-sugam-plum focus:bg-white outline-none transition-all shadow-inner"
            />
            <Search className="w-4 h-4 text-sugam-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-sugam-plum text-white text-xs font-bold px-3 py-1.5 rounded-full"
            >
              Go
            </button>
          </form>
        </div>
      </div>

      {/* Department Navigation Bar (Directly below compact header on desktop) */}
      <nav className="hidden md:block bg-sugam-bg/70 border-t border-sugam-divider text-xs font-semibold text-sugam-text">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-2">
            <Link
              href="/categories"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sugam-plum text-white hover:bg-sugam-plum-dark transition-colors shrink-0"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>All Departments</span>
            </Link>

            {categories.slice(0, 7).map((cat) => (
              <Link
                key={cat.uuid || cat.id}
                href={`/search?category=${encodeURIComponent(cat.uuid)}`}
                className="px-3 py-1.5 rounded-lg hover:bg-white hover:text-sugam-plum text-sugam-text/80 transition-colors shrink-0 font-medium"
              >
                {cat.name}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-4 shrink-0 text-sugam-muted pl-4 border-l border-sugam-divider">
            <Link
              href="/search?sortBy=topSellers"
              className="hover:text-black transition-colors flex items-center gap-1 font-bold text-sugam-text"
            >
              <Sparkles className="w-3.5 h-3.5 text-black" />
              <span>Best Sellers</span>
            </Link>
            <Link
              href="/search?is_featured=true"
              className="hover:text-sugam-plum transition-colors"
            >
              Featured Finds
            </Link>
            <Link href="/contact" className="hover:text-sugam-plum transition-colors">
              Help
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
}
