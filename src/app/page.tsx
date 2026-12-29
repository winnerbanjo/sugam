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

  return (
    <div className="min-h-screen flex flex-col bg-sugam-bg text-sugam-text">
      {/* 1. Store Notice */}
      <StoreNoticeBar />

      {/* 2. Header & Search & Departments */}
      <Header />

      <main className="flex-1 max-w-7xl mx-auto px-3 sm:px-6 w-full space-y-6 sm:space-y-10 py-4 sm:py-6">
        {pageLoading && <p className="text-center text-xs font-semibold text-sugam-muted">Loading live Nile catalogue…</p>}
        {pageError && (
          <div role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            Could not load the live Nile catalogue: {pageError}
          </div>
        )}
        {/* Brand collections */}
        <section className="relative isolate overflow-hidden rounded-2xl border border-neutral-400 shadow-lg">
          <div className="absolute inset-0 -z-10" style={{
            background: 'radial-gradient(ellipse at 15% 10%, #fff 0%, transparent 38%), radial-gradient(ellipse at 75% 90%, #fff 0%, transparent 34%), repeating-linear-gradient(155deg, #b9b9b9 0%, #f5f5f5 8%, #a8a8a8 15%, #e8e8e8 23%, #fff 29%, #a7a7a7 37%)'
          }} />
          <div className="flex min-h-[160px] items-center justify-center gap-3 px-3 py-4 sm:min-h-[280px] sm:gap-8 sm:px-10 lg:justify-between lg:px-16">
            <Link href={categories.find((item) => /^(made in )?sugam$/i.test(item.name.trim())) ? `/search?category=${encodeURIComponent(categories.find((item) => /^(made in )?sugam$/i.test(item.name.trim()))!.uuid)}` : "/search?q=SUGAM"} className="group relative flex h-24 w-24 shrink-0 sm:h-52 sm:w-52 flex-col items-center justify-center overflow-hidden rounded-full border-[3px] border-[#d2ae69] bg-black shadow-xl transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 sm:h-52 sm:w-52">
              <img src="/images/logo.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-65" />
              <span className="relative rounded-full bg-black/65 px-3 py-1 text-center font-serif text-sm font-bold uppercase leading-tight text-[#f5d69a] sm:text-2xl">Made in<br />SUGAM</span>
            </Link>
            <nav aria-label="Shop brand collections" className="flex flex-1 flex-wrap items-center justify-center gap-2 sm:gap-5">
              {['Balenciaga', 'Rockers'].map((brand) => {
                const category = categories.find((item) => item.name.trim().toLowerCase() === brand.toLowerCase());
                const href = category ? `/search?category=${encodeURIComponent(category.uuid)}` : `/search?q=${encodeURIComponent(brand)}`;
                return (
                  <Link key={brand} href={href} className="rounded-[50%] border-2 border-[#d2ae69] bg-black px-3 py-2 font-serif text-sm sm:px-5 sm:py-3 sm:text-base font-semibold text-white shadow-[0_4px_8px_rgba(0,0,0,0.4)] transition hover:bg-neutral-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 sm:px-9 sm:py-4 sm:text-2xl">
                    {brand}
                  </Link>
                );
              })}
            </nav>
          </div>
        </section>

        {/* 4. Shop by Category (Horizontal browsing on mobile & All categories link) */}
        {categories.length > 0 && (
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
              {categories.map((cat) => (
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
