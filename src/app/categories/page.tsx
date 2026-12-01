'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { BottomNav } from '@/components/layout/BottomNav';
import { Footer } from '@/components/layout/Footer';
import { Category } from '@/types/nile';
import { nile } from '@/lib/nile/client';
import { parseImageUrl } from '@/lib/nile/config';
import { Layers, ArrowRight, ChevronRight } from 'lucide-react';

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    nile.listCategories().then((res) => {
      if (mounted) {
        setCategories(res);
        setIsLoading(false);
      }
    }).catch((err: unknown) => {
      if (mounted) {
        setError(err instanceof Error ? err.message : 'Could not load live departments from Nile.');
        setIsLoading(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-sugam-bg text-sugam-text">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 w-full py-6 sm:py-10 space-y-6">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 text-xs text-sugam-muted">
            <Link href="/" className="hover:text-sugam-plum">
              Home
            </Link>
            <span>/</span>
            <span className="text-sugam-text font-bold">All Departments</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-black tracking-tight flex items-center gap-2 uppercase">
            <Layers className="w-6 h-6 text-black" />
            <span>Store Departments</span>
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500">
            Browse through SUGAM&apos;s full catalogue organized by department.
          </p>
        </div>

        {isLoading ? (
          <div className="py-20 text-center">
            <div className="w-10 h-10 border-4 border-neutral-200 border-t-black rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs font-bold text-neutral-500">Loading departments…</p>
          </div>
        ) : error ? (
          <div role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">Could not load live Nile departments: {error}</div>
        ) : categories.length === 0 ? (
          <p className="py-12 text-center text-sm text-sugam-muted">No departments are currently published in Nile.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {categories.map((cat) => (
              <Link
                key={cat.uuid || cat.id}
                href={`/search?category=${encodeURIComponent(cat.uuid)}`}
                className="group bg-white rounded-2xl border border-neutral-200 hover:border-black p-4 sm:p-5 flex items-center gap-4 shadow-xs hover:shadow-md transition-all"
              >
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-neutral-100 overflow-hidden border border-neutral-200 shrink-0 group-hover:scale-105 transition-transform">
                  {parseImageUrl(cat.imageUrl) ? (
                    <img
                      src={parseImageUrl(cat.imageUrl)}
                      alt={cat.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-black text-black text-sm">
                      {cat.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <h2 className="text-base font-bold text-black group-hover:underline transition-all truncate uppercase tracking-tight">
                    {cat.name}
                  </h2>
                  {cat.description && (
                    <p className="text-xs text-neutral-500 line-clamp-2 mt-1">
                      {cat.description}
                    </p>
                  )}
                  <div className="flex items-center gap-1 text-xs font-bold text-black mt-2">
                    <span>
                      {cat.productCount !== undefined ? `${cat.productCount} items` : 'Explore'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
}
