'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { BottomNav } from '@/components/layout/BottomNav';
import { Footer } from '@/components/layout/Footer';
import { ProductCard } from '@/components/ui/ProductCard';
import { Product, Category, PaginationMeta } from '@/types/nile';
import { nile } from '@/lib/nile/client';
import { useStore } from '@/context/StoreContext';
import {
  Search,
  Filter,
  ArrowUpDown,
  RotateCcw,
  Layers,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';

function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { currency } = useStore();

  const queryParam = searchParams.get('q') || searchParams.get('search') || '';
  const categoryParam = searchParams.get('category') || '';
  const sortByParam = (searchParams.get('sortBy') as any) || 'newest';
  const sortOrderParam = (searchParams.get('sortOrder') as any) || (sortByParam === 'price' ? 'asc' : 'desc');
  const pageParam = parseInt(searchParams.get('page') || '1', 10);
  const isFeaturedParam = searchParams.get('is_featured') === 'true';

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    currentPage: 1,
    totalPages: 1,
    totalProducts: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Update URL helper to maintain shareable state
  const updateParams = (updates: Record<string, string | null>) => {
    const nextParams = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (v === null || v === '') {
        nextParams.delete(k);
      } else {
        nextParams.set(k, v);
      }
    });
    router.push(`/search?${nextParams.toString()}`);
  };

  // Load categories
  useEffect(() => {
    let mounted = true;
    nile.listCategories().then((res) => {
      if (mounted) setCategories(res);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Fetch products matching search & category & sort
  useEffect(() => {
    let mounted = true;
    setIsLoading(true);
    setError(null);

    nile
      .listProducts({
        search: queryParam || undefined,
        category: categoryParam || undefined,
        sortBy: sortByParam,
        sortOrder: sortOrderParam,
        page: pageParam,
        limit: 16,
        is_featured: isFeaturedParam ? true : undefined,
      })
      .then((res) => {
        if (mounted) {
          setProducts(res.products);
          setMeta(res.meta);
          setIsLoading(false);
        }
      })
      .catch((err: any) => {
        if (mounted) {
          setError(err.message || 'Unable to load products. Please check your connection.');
          setIsLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, [queryParam, categoryParam, sortByParam, sortOrderParam, pageParam, isFeaturedParam]);

  const activeCategory = categories.find((c) => c.uuid === categoryParam || c.name === categoryParam);

  return (
    <div className="min-h-screen flex flex-col bg-sugam-bg text-sugam-text">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto px-3 sm:px-6 w-full py-4 sm:py-8 space-y-6">
        {/* Breadcrumb & Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs text-sugam-muted mb-1">
              <Link href="/" className="hover:text-sugam-plum">
                Home
              </Link>
              <span>/</span>
              <span>Catalogue</span>
              {activeCategory && (
                <>
                  <span>/</span>
                  <span className="text-sugam-text font-bold">{activeCategory.name}</span>
                </>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl font-black text-sugam-plum tracking-tight flex items-center gap-2">
              {queryParam ? (
                <>
                  <span>Results for &ldquo;{queryParam}&rdquo;</span>
                  <button
                    onClick={() => updateParams({ q: null, search: null, page: '1' })}
                    className="p-1 rounded-full hover:bg-white text-sugam-muted hover:text-sugam-text"
                    title="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </>
              ) : activeCategory ? (
                activeCategory.name
              ) : isFeaturedParam ? (
                'Featured Finds'
              ) : sortByParam === 'topSellers' ? (
                'Best Sellers'
              ) : (
                'Department Catalogue'
              )}
              {!isLoading && (
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-white border border-sugam-border text-sugam-muted">
                  {meta.totalProducts} items
                </span>
              )}
            </h1>
          </div>

          {/* Sort Controls (Newest, Best sellers, Price low to high, Price high to low) */}
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="text-xs font-bold text-sugam-muted shrink-0 flex items-center gap-1">
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span>Sort:</span>
            </span>
            <select
              value={`${sortByParam}-${sortOrderParam}`}
              onChange={(e) => {
                const [sb, so] = e.target.value.split('-');
                updateParams({ sortBy: sb, sortOrder: so, page: '1' });
              }}
              className="text-xs font-semibold bg-white border border-sugam-border text-sugam-plum px-3 py-2 rounded-xl outline-none focus:border-sugam-plum shadow-xs cursor-pointer"
            >
              <option value="newest-desc">Newest Arrivals</option>
              <option value="topSellers-desc">Best Sellers</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Filter bar: Category Pills (Horizontal scrolling on mobile) */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            onClick={() => updateParams({ category: null, page: '1' })}
            className={`px-3 py-1.5 rounded-full text-xs font-bold shrink-0 transition-colors ${
              !categoryParam
                ? 'bg-sugam-plum text-white shadow-xs'
                : 'bg-white text-sugam-text border border-sugam-border hover:bg-sugam-bg'
            }`}
          >
            All Departments
          </button>

          {categories.map((cat) => {
            const isSelected = categoryParam === cat.uuid || categoryParam === cat.name;
            return (
              <button
                key={cat.uuid || cat.id}
                onClick={() => updateParams({ category: cat.uuid, page: '1' })}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-colors ${
                  isSelected
                    ? 'bg-sugam-plum text-white font-bold shadow-xs'
                    : 'bg-white text-sugam-text border border-sugam-border hover:bg-sugam-bg'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        {/* Main Content State: Loading, Error, Empty or Products Grid */}
        {isLoading ? (
          <div className="py-20 text-center space-y-3">
            <div className="w-10 h-10 border-4 border-sugam-plum/20 border-t-sugam-plum rounded-full animate-spin mx-auto" />
            <p className="text-xs font-bold text-sugam-muted">Scanning department store catalogue…</p>
          </div>
        ) : error ? (
          <div className="bg-white rounded-2xl border border-neutral-200 p-8 text-center max-w-md mx-auto space-y-3 shadow-xs">
            <h3 className="font-black text-black text-sm uppercase tracking-wider">Catalogue is Updating</h3>
            <p className="text-xs text-neutral-500">
              Department items are syncing. Please refresh in a moment to view the latest inventory.
            </p>
            <div className="pt-1">
              <button
                onClick={() => window.location.reload()}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-black hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-wider transition-colors shadow-xs"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Refresh Catalogue</span>
              </button>
            </div>
          </div>
        ) : products.length === 0 ? (
          /* Empty State: retain query, clear-search button, show departments */
          <div className="bg-white rounded-2xl border border-sugam-border p-8 sm:p-12 text-center max-w-lg mx-auto space-y-4">
            <div className="w-14 h-14 rounded-full bg-sugam-bg text-sugam-muted flex items-center justify-center mx-auto">
              <Search className="w-6 h-6 opacity-60" />
            </div>
            <h3 className="text-base font-bold text-sugam-plum">
              No matching products found
            </h3>
            <p className="text-xs text-sugam-muted leading-relaxed">
              We couldn&apos;t find any items matching &ldquo;{queryParam || categoryParam}&rdquo;. Check your spelling or browse our main departments below.
            </p>

            <div className="pt-2 flex justify-center">
              <button
                onClick={() => router.push('/search')}
                className="px-5 py-2.5 rounded-xl bg-sugam-plum hover:bg-sugam-plum-dark text-white text-xs font-bold transition-colors"
              >
                Clear Filters & View All
              </button>
            </div>

            {/* Department shortcuts */}
            <div className="pt-6 border-t border-sugam-divider text-left">
              <p className="text-[11px] font-bold uppercase tracking-wider text-sugam-muted mb-2">
                Available Departments
              </p>
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <Link
                    key={c.uuid || c.id}
                    href={`/search?category=${encodeURIComponent(c.uuid)}`}
                    className="px-3 py-1.5 rounded-lg bg-sugam-bg hover:bg-sugam-plum hover:text-white text-sugam-text text-xs font-medium transition-colors"
                  >
                    {c.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Product Grid (2 columns on mobile, 4-6 on wider screens) */
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-2.5 sm:gap-4">
              {products.map((p) => (
                <ProductCard key={p.uuid} product={p} currency={currency} />
              ))}
            </div>

            {/* Pagination Controls */}
            {meta.totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 pt-8 pb-4">
                <button
                  onClick={() => updateParams({ page: String(meta.currentPage - 1) })}
                  disabled={!meta.hasPreviousPage}
                  className="flex items-center gap-1 px-4 py-2 rounded-xl bg-white border border-sugam-border text-xs font-bold text-sugam-plum hover:bg-sugam-bg disabled:opacity-30 disabled:cursor-not-allowed shadow-xs"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                <span className="text-xs font-semibold text-sugam-muted">
                  Page <strong className="text-sugam-text">{meta.currentPage}</strong> of{' '}
                  <strong className="text-sugam-text">{meta.totalPages}</strong>
                </span>

                <button
                  onClick={() => updateParams({ page: String(meta.currentPage + 1) })}
                  disabled={!meta.hasNextPage}
                  className="flex items-center gap-1 px-4 py-2 rounded-xl bg-white border border-sugam-border text-xs font-bold text-sugam-plum hover:bg-sugam-bg disabled:opacity-30 disabled:cursor-not-allowed shadow-xs"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-xs text-sugam-muted">
          Loading Search…
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
