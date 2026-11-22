'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Product } from '@/types/nile';
import { formatMoney, getDiscountPercentage, parseImageUrl } from '@/lib/nile/config';
import { useCart } from '@/context/CartContext';
import { ShoppingBag, Check, Plus, AlertCircle, ArrowRight } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  currency?: string;
}

export function ProductCard({ product, currency = 'NGN' }: ProductCardProps) {
  const { addToCart, isUpdating } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  const mainImage = parseImageUrl(product.imageUrl);
  const effectivePrice = product.discountedPrice ?? product.price;
  const hasDiscount = product.discountedPrice != null && product.discountedPrice < product.price;
  const discountPct = getDiscountPercentage(product.price, product.discountedPrice);

  const isSoldOut = product.isSoldOut || (product.stock <= 0 && !product.hasVariants);
  const requiresChoice = product.hasVariants || product.customizationEnabled;

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (requiresChoice) {
      // Direct customer to product detail page to choose options
      window.location.href = `/product/${product.uuid}`;
      return;
    }

    if (isSoldOut || isUpdating) return;

    setAddError(null);
    const result = await addToCart({
      productId: product.uuid,
      quantity: product.minimumOrderQuantity || 1,
      isVariant: false,
    });

    if (result.success) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 2000);
    } else {
      setAddError(result.error || 'Failed to add');
      setTimeout(() => setAddError(null), 3000);
    }
  };

  return (
    <div className="group relative bg-white rounded-xl sm:rounded-2xl border border-sugam-border/70 hover:border-sugam-plum/40 overflow-hidden shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between">
      {/* Product Image Link */}
      <Link href={`/product/${product.uuid}`} className="relative block aspect-square bg-sugam-bg overflow-hidden">
        {mainImage ? (
          <img
            src={mainImage}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              // Clean fallback for missing photos
              (e.target as HTMLElement).style.display = 'none';
              const parent = (e.target as HTMLElement).parentElement;
              if (parent) {
                parent.classList.add('flex', 'items-center', 'justify-center', 'text-sugam-muted');
                parent.innerHTML = '<span class="text-xs font-bold text-sugam-muted/70 uppercase">SUGAM</span>';
              }
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-sugam-muted/50 font-bold text-xs uppercase">
            SUGAM
          </div>
        )}

        {/* Promo badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1 items-start z-10">
          {hasDiscount && discountPct && (
            <span className="bg-sugam-orange text-white text-[10px] sm:text-[11px] font-black px-1.5 sm:px-2 py-0.5 rounded-md shadow-xs">
              -{discountPct}%
            </span>
          )}
          {product.freeShipping && (
            <span className="bg-emerald-600 text-white text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded shadow-xs">
              Free Delivery
            </span>
          )}
          {product.isPreorder && (
            <span className="bg-sugam-plum text-white text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded shadow-xs">
              Pre-Order
            </span>
          )}
        </div>

        {/* Sold out badge */}
        {isSoldOut && (
          <div className="absolute inset-0 bg-white/75 backdrop-blur-[2px] flex items-center justify-center z-10">
            <span className="bg-stone-900 text-white text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
              Sold Out
            </span>
          </div>
        )}
      </Link>

      {/* Product Details */}
      <div className="p-2.5 sm:p-3.5 flex flex-col flex-1 justify-between gap-2">
        <div>
          {/* Category Tag */}
          {product.category?.name && (
            <p className="text-[10px] font-bold uppercase tracking-wider text-sugam-muted mb-0.5 line-clamp-1">
              {product.category.name}
            </p>
          )}

          {/* Product Name (Readable across 2 lines) */}
          <Link href={`/product/${product.uuid}`}>
            <h3 className="text-xs sm:text-sm font-semibold text-sugam-text group-hover:text-sugam-plum line-clamp-2 leading-snug">
              {product.name}
            </h3>
          </Link>
        </div>

        {/* Price & Action Section */}
        <div className="pt-1 border-t border-sugam-divider/60">
          <div className="flex items-baseline gap-1.5 flex-wrap mb-2">
            <span className="text-sm sm:text-base font-black text-sugam-plum tracking-tight">
              {formatMoney(effectivePrice, currency)}
            </span>
            {hasDiscount && (
              <span className="text-[11px] sm:text-xs text-sugam-muted line-through font-medium">
                {formatMoney(product.price, currency)}
              </span>
            )}
          </div>

          {/* Unit sold social proof (Temu-style density) */}
          {product.unitSold && product.unitSold > 10 ? (
            <p className="text-[10px] text-sugam-muted/90 font-medium mb-2 line-clamp-1">
              ⚡ {product.unitSold}+ bought
            </p>
          ) : null}

          {/* Quick-add or Choose Options Button */}
          {requiresChoice ? (
            <Link
              href={`/product/${product.uuid}`}
              className="w-full flex items-center justify-center gap-1.5 py-1.5 sm:py-2 px-2 rounded-lg bg-sugam-bg hover:bg-sugam-plum hover:text-white text-sugam-plum text-xs font-bold transition-colors border border-sugam-border/80"
            >
              <span>Choose options</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          ) : (
            <button
              onClick={handleQuickAdd}
              disabled={isSoldOut || isUpdating}
              className={`w-full flex items-center justify-center gap-1.5 py-1.5 sm:py-2 px-2 rounded-lg text-xs font-bold transition-all ${
                justAdded
                  ? 'bg-emerald-600 text-white'
                  : isSoldOut
                  ? 'bg-stone-100 text-stone-400 cursor-not-allowed'
                  : 'bg-sugam-plum hover:bg-sugam-plum-dark text-white shadow-xs'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Added</span>
                </>
              ) : isSoldOut ? (
                <span>Out of stock</span>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>Quick Add</span>
                </>
              )}
            </button>
          )}

          {addError && (
            <p className="text-[10px] text-red-600 text-center mt-1 flex items-center justify-center gap-1">
              <AlertCircle className="w-3 h-3 shrink-0" />
              <span>{addError}</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
