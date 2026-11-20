'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { BottomNav } from '@/components/layout/BottomNav';
import { Footer } from '@/components/layout/Footer';
import { ProductDetailView } from '@/components/product/ProductDetailView';
import { Product } from '@/types/nile';
import { nile } from '@/lib/nile/client';
import { AlertCircle, ArrowLeft } from 'lucide-react';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const uuid = params?.uuid as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!uuid) return;
    let mounted = true;
    setIsLoading(true);

    nile
      .getProduct(uuid)
      .then((data) => {
        if (mounted) {
          setProduct(data);
          setIsLoading(false);
        }
      })
      .catch((err: any) => {
        if (mounted) {
          setError(err.message || 'Product not found in current store catalog.');
          setIsLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, [uuid]);

  return (
    <div className="min-h-screen flex flex-col bg-sugam-bg text-sugam-text">
      <Header />

      <main className="flex-1">
        {isLoading ? (
          <div className="max-w-7xl mx-auto px-4 py-24 text-center">
            <div className="w-10 h-10 border-4 border-sugam-plum/20 border-t-sugam-plum rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs font-bold text-sugam-muted">Fetching product details from Nile…</p>
          </div>
        ) : error || !product ? (
          <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
              <AlertCircle className="w-7 h-7" />
            </div>
            <h1 className="text-xl font-bold text-sugam-plum">Product Unavailable</h1>
            <p className="text-xs text-sugam-muted leading-relaxed">
              {error || 'This item may have been moved, unpublished, or discontinued by the merchant.'}
            </p>
            <div className="pt-2 flex justify-center gap-3">
              <button
                onClick={() => router.back()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-sugam-border text-xs font-bold hover:bg-white transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Go Back</span>
              </button>
              <Link
                href="/search"
                className="px-5 py-2.5 rounded-xl bg-sugam-plum text-white text-xs font-bold hover:bg-sugam-plum-dark transition-colors"
              >
                Browse Catalogue
              </Link>
            </div>
          </div>
        ) : (
          <ProductDetailView product={product} />
        )}
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
}
