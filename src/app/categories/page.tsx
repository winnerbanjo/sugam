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

  useEffect(() => {
    let mounted = true;
    nile.listCategories().then((res) => {
      if (mounted) {
        setCategories(res);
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
          <h1 className="text-2xl sm:text-3xl font-black text-sugam-plum tracking-tight flex items-center gap-2">
            <Layers className="w-6 h-6 text-sugam-orange" />
            <span>Store Departments</span>
          </h1>
          <p className="text-xs sm:text-sm text-sugam-muted">
            Browse through SUGAM&apos;s full catalogue organized by department.
          </p>
        </div>

        {isLoading ? (
          <div className="py-20 text-center">
            <div className="w-10 h-10 border-4 border-sugam-plum/20 border-t-sugam-plum rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs font-bold text-sugam-muted">Loading departments…</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {categories.map((cat) => (
              <Link
                key={cat.uuid || cat.id}
                href={`/search?category=${encodeURIComponent(cat.uuid)}`}
                className="group bg-white rounded-2xl border border-sugam-border/70 hover:border-sugam-plum/40 p-4 sm:p-5 flex items-center gap-4 shadow-xs hover:shadow-md transition-all"
              >
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-sugam-bg overflow-hidden border border-sugam-divider shrink-0 group-hover:scale-105 transition-transform">
                  {parseImageUrl(cat.imageUrl) ? (
                    <img
                      src={parseImageUrl(cat.imageUrl)}
                      alt={cat.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-black text-sugam-plum text-sm">
                      {cat.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <h2 className="text-base font-bold text-sugam-plum group-hover:text-sugam-orange transition-colors truncate">
                    {cat.name}
                  </h2>
                  {cat.description && (
                    <p className="text-xs text-sugam-muted line-clamp-2 mt-1">
                      {cat.description}
                    </p>
                  )}
                  <div className="flex items-center gap-1 text-xs font-semibold text-sugam-orange mt-2">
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
