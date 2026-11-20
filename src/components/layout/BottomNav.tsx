'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { Home, Grid, ShoppingBag, User } from 'lucide-react';

export function BottomNav() {
  const pathname = usePathname();
  const { itemCount } = useCart();

  const navItems = [
    { label: 'Home', href: '/', icon: Home, exact: true },
    { label: 'Categories', href: '/categories', icon: Grid, exact: false },
    { label: 'Cart', href: '/cart', icon: ShoppingBag, exact: false, badge: itemCount },
    { label: 'Account', href: '/account', icon: User, exact: false },
  ];

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-sugam-divider shadow-lg pb-safe"
      aria-label="Mobile Navigation"
    >
      <div className="grid grid-cols-4 h-14 max-w-md mx-auto items-center">
        {navItems.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center h-full relative transition-colors ${
                isActive ? 'text-sugam-plum font-bold' : 'text-sugam-muted hover:text-sugam-text'
              }`}
            >
              <div className="relative">
                <Icon
                  className={`w-5 h-5 transition-transform ${
                    isActive ? 'scale-110 text-sugam-plum' : ''
                  }`}
                  strokeWidth={isActive ? 2.5 : 2}
                />
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 bg-sugam-orange text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center ring-2 ring-white">
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] mt-1 tracking-tight">{item.label}</span>
              {isActive && (
                <span className="absolute top-0 w-8 h-0.5 bg-sugam-plum rounded-full" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
