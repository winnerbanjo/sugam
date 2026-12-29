'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { BottomNav } from '@/components/layout/BottomNav';
import { Footer } from '@/components/layout/Footer';
import { StoreNoticeBar } from '@/components/layout/StoreNoticeBar';
import { ProductCard } from '@/components/ui/ProductCard';
import { Category, Product } from '@/types/nile';
import { nile } from '@/lib/nile/client';
import { useStore } from '@/context/StoreContext';
import { parseImageUrl } from '@/lib/nile/config';
import {
  Sparkles,
  Flame,
  Clock,
  Compass,
  ArrowRight,
  ChevronRight,
  TrendingUp,
  Tag,
  ShieldCheck,
} from 'lucide-react';

export default function HomePage() {
  const router = useRouter();
  const { currency, store } = useStore();

  const [categories, setCategories] = useState<Category[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [topSellers, setTopSellers] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  
  // "More to explore" paginated section
  const [exploreProducts, setExploreProducts] = useState<Product[]>([]);
  const [explorePage, setExplorePage] = useState(1);
  const [hasMoreExplore, setHasMoreExplore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [pageError, setPageError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadHomepageData() {
      try {
        const [cats, featRes, topRes, newRes, exploreRes] = await Promise.all([
          nile.listCategories(),
          nile.listProducts({ is_featured: true, limit: 6 }),
          nile.listProducts({ sortBy: 'topSellers', limit: 6 }),
          nile.listProducts({ sortBy: 'newest', limit: 6 }),
          nile.listProducts({ page: 1, limit: 8 }),
        ]);

        if (mounted) {
          setCategories(cats);

          // Consolidate overlapping sections for small launch catalogue
          // Ensure we don't repeat the exact same 4 items in each list
          const seenIds = new Set<string>();

          const featList: Product[] = [];
          if (featRes.products && featRes.products.length > 0) {
            featRes.products.forEach((p) => {
              featList.push(p);
              seenIds.add(p.uuid);
            });
          }
          setFeaturedProducts(featList);

          const topList: Product[] = [];
          topRes.products.forEach((p) => {
            if (!seenIds.has(p.uuid) || featList.length < 3) {
              topList.push(p);
              seenIds.add(p.uuid);
            }
          });
          setTopSellers(topList.length > 0 ? topList : topRes.products.slice(0, 4));

          const newList: Product[] = [];
          newRes.products.forEach((p) => {
            if (!seenIds.has(p.uuid) || topList.length < 3) {
              newList.push(p);
              seenIds.add(p.uuid);
            }
          });
          setNewArrivals(newList.length > 0 ? newList : newRes.products.slice(0, 4));

          setExploreProducts(exploreRes.products);
          setHasMoreExplore(exploreRes.meta.hasNextPage);
          setExplorePage(1);
        }
      } catch (err) {
        console.error('Failed to load homepage data:', err);
        if (mounted) setPageError(err instanceof Error ? err.message : 'Could not load live catalogue data from Nile.');
      } finally {
        if (mounted) setPageLoading(false);
      }
    }

    loadHomepageData();

    return () => {
      mounted = false;
    };
  }, []);

  // "Load more" handler for More to explore
  const handleLoadMore = async () => {
    if (isLoadingMore || !hasMoreExplore) return;
    setIsLoadingMore(true);

    try {
      const nextPage = explorePage + 1;
      const res = await nile.listProducts({ page: nextPage, limit: 8 });
      setExploreProducts((prev) => [...prev, ...res.products]);
      setExplorePage(nextPage);
      setHasMoreExplore(res.meta.hasNextPage);
    } catch (err) {
      console.error('Failed to load more products:', err);
    } finally {
      setIsLoadingMore(false);
    }
  };

  const carouselCategories = categories.filter(
    (category) => !['balenciaga', 'rockers fashion'].includes(category.name.trim().toLowerCase())
  );

  return (
    <div className="min-h-screen flex flex-col bg-sugam-bg text-sugam-text">
      {/* 1. Store Notice */}
      <StoreNoticeBar />

      {/* 2. Header & Search & Departments */}
      <Header />

      <main className="flex-1 max-w-7xl mx-auto px-3 sm:px-6 w-full space-y-6 sm:space-y-10 py-4 sm:py-6">
        {pageLoading && <p className="text-center text-xs font-semibold text-sugam-muted">Loading catalogue…</p>}
        {pageError && (
          <div role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            Could not load the catalogue. Please try again.
          </div>
        )}
        {/* 3. Featured Brand Banner (Sleek Black & Liquid Chrome Aesthetic) */}
        <section className="relative rounded-2xl overflow-hidden bg-black text-white border border-neutral-800 shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-12 items-center">
            <div className="p-6 sm:p-8 md:p-12 md:col-span-7 space-y-4 sm:space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-900 border border-neutral-700 text-neutral-300 text-[10px] font-bold uppercase tracking-[0.25em]">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                <span>{store?.name || 'Store'}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-5xl font-black tracking-tight leading-tight uppercase">
                {store?.name || 'Store'}
              </h1>
              <p className="text-xs sm:text-sm text-neutral-400 max-w-md leading-relaxed font-normal">
                {store?.about || 'Browse current products, prices, and availability from the live Nile catalogue.'}
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link
                  href="/search?sortBy=topSellers"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-neutral-200 text-black text-xs font-black uppercase tracking-wider transition-all shadow-md active:scale-95"
                >
                  <span>Shop Best Sellers</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/categories"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-white text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  All Departments
                </Link>
              </div>
            </div>

            <div className="flex items-center justify-center p-6 md:p-8 md:col-span-5 relative">
              <div className="relative w-48 h-48 sm:w-60 sm:h-60 rounded-2xl overflow-hidden bg-black ring-1 ring-neutral-800 shadow-2xl flex items-center justify-center group">
                {store?.banner || store?.logo ? (
                  <img src={store?.banner || store?.logo || ''} alt={store?.name || 'Store'} className="w-full h-full object-cover p-2 group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <span className="text-xl font-black tracking-[0.2em]">{store?.name || 'Store'}</span>
                )}
              </div>
            </div>
          </div>
        </section>

        <nav aria-label="Shop collections" className="grid grid-cols-3 gap-2 sm:gap-3">
          {['MADE IN SUGAM', 'ROCKERS FASHION', 'BALENCIAGA'].map((label) => {
            const category = categories.find((item) => item.name.trim().toUpperCase() === label);
            const href = category ? `/search?category=${encodeURIComponent(category.uuid)}` : `/search?q=${encodeURIComponent(label)}`;
            return (
              <Link key={label} href={href} className="group flex min-h-20 items-center justify-center gap-3 rounded-xl border border-neutral-700 bg-black px-2 py-4 text-center text-white shadow-sm transition hover:border-neutral-500 hover:bg-neutral-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 sm:min-h-24 sm:justify-between sm:rounded-2xl sm:px-5">
                <span className="font-serif text-xs font-bold tracking-wide sm:text-lg">{label}</span>
                <ArrowRight className="hidden h-5 w-5 shrink-0 text-neutral-400 transition-transform group-hover:translate-x-1 sm:block" />
              </Link>
            );
          })}
        </nav>

        {/* 4. Shop by Category (Horizontal browsing on mobile & All categories link) */}
        {carouselCategories.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-4 rounded-full bg-black" />
                <h2 className="text-base sm:text-lg font-bold text-black uppercase tracking-tight">
                  Shop by Department
                </h2>
              </div>
              <Link
                href="/categories"
                className="text-xs font-bold text-black hover:underline flex items-center gap-0.5"
              >
                <span>All Categories</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Category Tiles (Scrollable on mobile, grid on desktop) */}
            <div className="flex sm:grid sm:grid-cols-3 md:grid-cols-6 gap-3 overflow-x-auto no-scrollbar pb-1">
              {carouselCategories.map((cat) => (
                <Link
                  key={cat.uuid || cat.id}
                  href={`/search?category=${encodeURIComponent(cat.uuid)}`}
                  className="flex-shrink-0 w-28 sm:w-auto group flex flex-col items-center bg-white rounded-xl sm:rounded-2xl p-3 border border-sugam-border/70 hover:border-sugam-plum/40 hover:shadow-sm transition-all text-center"
                >
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-sugam-bg overflow-hidden mb-2 border border-sugam-divider group-hover:scale-105 transition-transform">
                    {parseImageUrl(cat.imageUrl) ? (
                      <img
                        src={parseImageUrl(cat.imageUrl)}
                        alt={cat.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs font-bold text-sugam-plum">
                        {cat.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <span className="text-xs font-bold text-sugam-text group-hover:text-sugam-plum line-clamp-1">
                    {cat.name}
                  </span>
                  {cat.productCount !== undefined && (
                    <span className="text-[10px] text-sugam-muted">
                      {cat.productCount} items
                    </span>
                  )}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* 5. Featured Finds (From Nile is_featured=true) */}
        {featuredProducts.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-black text-white flex items-center justify-center">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
                <h2 className="text-base sm:text-lg font-bold text-black uppercase tracking-tight">
                  Featured Finds
                </h2>
              </div>
              <Link
                href="/search?is_featured=true"
                className="text-xs font-bold text-black hover:underline flex items-center gap-0.5"
              >
                <span>View all</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-4">
              {featuredProducts.map((p) => (
                <ProductCard key={p.uuid} product={p} currency={currency} />
              ))}
            </div>
          </section>
        )}

        {/* 6. Best Sellers (Nile topSellers sort) */}
        {topSellers.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-black text-white flex items-center justify-center">
                  <Flame className="w-3.5 h-3.5" />
                </div>
                <h2 className="text-base sm:text-lg font-bold text-black uppercase tracking-tight">
                  Best Sellers
                </h2>
              </div>
              <Link
                href="/search?sortBy=topSellers"
                className="text-xs font-bold text-black hover:underline flex items-center gap-0.5"
              >
                <span>View all</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-4">
              {topSellers.map((p) => (
                <ProductCard key={p.uuid} product={p} currency={currency} />
              ))}
            </div>
          </section>
        )}

        {/* 7. New Arrivals (Nile newest sort) */}
        {newArrivals.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-black text-white flex items-center justify-center">
                  <Clock className="w-3.5 h-3.5" />
                </div>
                <h2 className="text-base sm:text-lg font-bold text-black uppercase tracking-tight">
                  New Arrivals
                </h2>
              </div>
              <Link
                href="/search?sortBy=newest"
                className="text-xs font-bold text-black hover:underline flex items-center gap-0.5"
              >
                <span>View all</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-4">
              {newArrivals.map((p) => (
                <ProductCard key={p.uuid} product={p} currency={currency} />
              ))}
            </div>
          </section>
        )}

        {/* 8. More to Explore (Paginated product grid with working Load more button) */}
        <section className="pt-4 border-t border-sugam-divider">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-6 h-6 rounded-lg bg-sugam-plum/10 text-sugam-plum flex items-center justify-center">
              <Compass className="w-3.5 h-3.5" />
            </div>
            <h2 className="text-base sm:text-lg font-bold text-sugam-plum">
              More to Explore
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-2.5 sm:gap-4">
            {exploreProducts.map((p) => (
              <ProductCard key={`explore-${p.uuid}`} product={p} currency={currency} />
            ))}
          </div>

          {/* Working "Load more" button */}
          {hasMoreExplore && (
            <div className="mt-8 text-center">
              <button
                onClick={handleLoadMore}
                disabled={isLoadingMore}
                className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-full bg-white hover:bg-sugam-bg text-sugam-plum border border-sugam-border text-xs sm:text-sm font-bold shadow-xs hover:shadow transition-all disabled:opacity-50"
              >
                {isLoadingMore ? (
                  <span>Loading more items…</span>
                ) : (
                  <>
                    <span>Load More Products</span>
                    <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <Footer />

      {/* Mobile Bottom Navigation */}
      <BottomNav />
    </div>
  );
}
