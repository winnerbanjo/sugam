'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Product, ProductVariant, SizeGuideTool } from '@/types/nile';
import { formatMoney, getDiscountPercentage, parseImageUrls } from '@/lib/nile/config';
import { useCart } from '@/context/CartContext';
import { useStore } from '@/context/StoreContext';
import { nile } from '@/lib/nile/client';
import { ImageGallery } from '@/components/ui/ImageGallery';
import { SizeGuideModal } from '@/components/product/SizeGuideModal';
import { ProductReviews } from '@/components/product/ProductReviews';
import { ProductCard } from '@/components/ui/ProductCard';
import {
  ShoppingBag,
  Check,
  Plus,
  Minus,
  Ruler,
  Truck,
  RotateCcw,
  ShieldCheck,
  AlertCircle,
  Clock,
  Sparkles,
} from 'lucide-react';

interface ProductDetailViewProps {
  product: Product;
}

export function ProductDetailView({ product }: ProductDetailViewProps) {
  const { addToCart, isUpdating } = useCart();
  const { currency, store } = useStore();

  // Variant Selection State
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
    product.productVariants && product.productVariants.length > 0
      ? product.productVariants.find((v) => v.quantity > 0) || product.productVariants[0]
      : null
  );

  // Customization field state
  const [customizationText, setCustomizationText] = useState('');

  // Quantity selector
  const minQty = product.minimumOrderQuantity || 1;
  const [quantity, setQuantity] = useState<number>(minQty);

  // Size guide
  const [sizeGuide, setSizeGuide] = useState<SizeGuideTool | null>(null);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  // Related products
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);

  // Cart submission state
  const [justAdded, setJustAdded] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Fetch size guide and related products
  useEffect(() => {
    let mounted = true;
    nile.getSizeGuide().then((res) => {
      if (mounted && res.available && res.sizeGuide) {
        setSizeGuide(res.sizeGuide);
      }
    }).catch((err) => console.error('Could not load Nile size guide:', err));

    if (product.category?.uuid) {
      nile.listProducts({ category: product.category.uuid, limit: 6 }).then((res) => {
        if (mounted) {
          // exclude current product
          const others = res.products.filter((p) => p.uuid !== product.uuid);
          setRelatedProducts(others.slice(0, 4));
        }
      }).catch((err) => console.error('Could not load related Nile products:', err));
    }

    return () => {
      mounted = false;
    };
  }, [product.uuid, product.category?.uuid]);

  // Authoritative price and stock based on selected variant
  const currentPrice = selectedVariant
    ? (selectedVariant.discountedPrice ?? selectedVariant.price)
    : (product.discountedPrice ?? product.price);

  const originalPrice = selectedVariant ? selectedVariant.price : product.price;
  const hasDiscount = currentPrice < originalPrice;
  const discountPct = getDiscountPercentage(originalPrice, currentPrice);

  const availableStock = selectedVariant ? selectedVariant.quantity : product.stock;
  const isAvailable = availableStock > 0 && !product.isSoldOut;

  // Handle Add to Cart
  const handleAddToCart = async () => {
    if (!isAvailable || isUpdating) return;

    if (product.hasVariants && !selectedVariant) {
      setErrorMessage('Please choose a variant before adding to cart.');
      return;
    }

    setErrorMessage(null);

    const result = await addToCart({
      productId: product.uuid,
      quantity,
      isVariant: Boolean(selectedVariant),
      variantId: selectedVariant?.id || null,
      customizationData: customizationText.trim()
        ? { notes: customizationText.trim() }
        : null,
    });

    if (result.success) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 3000);
    } else {
      setErrorMessage(result.error || 'Failed to add item to cart.');
    }
  };

  // Extract all attribute names across variants (e.g. Size, Colour)
  const attributeNames = React.useMemo(() => {
    if (!product.productVariants) return [];
    const names = new Set<string>();
    product.productVariants.forEach((v) => {
      v.attributes.forEach((attr) => names.add(attr.productAttribute.name));
    });
    return Array.from(names);
  }, [product.productVariants]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs text-sugam-muted mb-6 overflow-x-auto no-scrollbar">
        <Link href="/" className="hover:text-sugam-plum shrink-0">
          Home
        </Link>
        <span>/</span>
        {product.category && (
          <>
            <Link
              href={`/search?category=${encodeURIComponent(product.category.uuid)}`}
              className="hover:text-sugam-plum shrink-0"
            >
              {product.category.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-sugam-text font-medium truncate shrink-0">{product.name}</span>
      </nav>

      {/* Main Split Layout: Gallery (Left) & Controls (Right) on Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Column: Gallery */}
        <div className="lg:col-span-7">
          <ImageGallery
            images={parseImageUrls(product.imageUrls, product.imageUrl)}
            productName={product.name}
          />
        </div>

        {/* Right Column: Purchasing Controls */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Header Info */}
          <div>
            {product.category?.name && (
              <span className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-1 block">
                {product.category.name}
              </span>
            )}
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-black tracking-tight leading-snug">
              {product.name}
            </h1>

            {/* Badges */}
            <div className="flex flex-wrap items-center gap-2 mt-3">
              {product.unitSold && product.unitSold > 10 && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-black bg-neutral-100 border border-neutral-200 px-2.5 py-1 rounded-full">
                  <Sparkles className="w-3.5 h-3.5 text-black" />
                  <span>{product.unitSold}+ units ordered</span>
                </span>
              )}
              {product.freeShipping && (
                <span className="text-xs font-bold text-neutral-900 bg-neutral-100 px-2.5 py-1 rounded-full border border-neutral-300">
                  Free Shipping
                </span>
              )}
              {product.isPreorder && (
                <span className="text-xs font-bold text-white bg-black px-2.5 py-1 rounded-full">
                  Pre-Order Available
                </span>
              )}
            </div>

            {/* Price Display */}
            <div className="flex items-baseline gap-3 mt-4">
              <span className="text-2xl sm:text-3xl font-black text-black tracking-tight">
                {formatMoney(currentPrice, currency)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-base sm:text-lg text-neutral-400 line-through font-medium">
                    {formatMoney(originalPrice, currency)}
                  </span>
                  {discountPct && (
                    <span className="bg-black text-white text-xs font-black px-2 py-0.5 rounded-md">
                      -{discountPct}% OFF
                    </span>
                  )}
                </>
              )}
            </div>

            {/* Stock State */}
            <div className="mt-2 flex items-center gap-2 text-xs font-medium">
              {isAvailable ? (
                <span className="text-emerald-700 font-semibold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                  In Stock ({availableStock} available for dispatch)
                </span>
              ) : (
                <span className="text-stone-500 font-semibold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-stone-400" />
                  Currently Out of Stock
                </span>
              )}
            </div>
          </div>

          <hr className="border-sugam-divider" />

          {/* Description */}
          {product.description && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-sugam-muted mb-2">
                Description
              </h3>
              <p className="text-sm text-sugam-text/90 leading-relaxed">
                {product.description}
              </p>
            </div>
          )}

          {/* Variants Selection */}
          {product.hasVariants && product.productVariants && product.productVariants.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-sugam-plum">
                  Select Option / Variant
                </span>
                {sizeGuide && (
                  <button
                    onClick={() => setSizeGuideOpen(true)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-black hover:underline"
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    <span>Size Guide</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {product.productVariants.map((v) => {
                  const isSelected = selectedVariant?.id === v.id;
                  const label = v.attributes.map((a) => a.attribute.name).join(' · ');
                  const variantStock = v.quantity;
                  const isVarSoldOut = variantStock <= 0;

                  return (
                    <button
                      key={v.id}
                      type="button"
                      disabled={isVarSoldOut}
                      onClick={() => setSelectedVariant(v)}
                      className={`p-2.5 rounded-xl border text-left transition-all ${
                        isSelected
                          ? 'border-sugam-plum bg-sugam-plum/5 ring-2 ring-sugam-plum/20 font-bold'
                          : isVarSoldOut
                          ? 'border-stone-200 bg-stone-50 text-stone-400 cursor-not-allowed line-through'
                          : 'border-sugam-border hover:border-sugam-plum/50 bg-white font-medium'
                      }`}
                    >
                      <div className="text-xs text-sugam-text leading-tight mb-1">{label}</div>
                      <div className="text-[11px] text-sugam-muted">
                        {isVarSoldOut ? 'Sold out' : `${variantStock} in stock`}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Customization Note Field (if enabled) */}
          {product.customizationEnabled && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-sugam-plum mb-1.5">
                Customisation Note
              </label>
              <input
                type="text"
                value={customizationText}
                onChange={(e) => setCustomizationText(e.target.value)}
                placeholder={product.customizationPlaceholder || 'Add custom initials or delivery instructions'}
                className="w-full text-xs p-3 rounded-xl border border-sugam-border bg-white focus:border-sugam-plum outline-none"
              />
            </div>
          )}

          {/* Quantity Selector & Add to Cart (Desktop) */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-4">
              <span className="text-xs font-bold uppercase tracking-wider text-sugam-muted">
                Quantity
              </span>
              <div className="flex items-center border border-sugam-border rounded-xl bg-white overflow-hidden shadow-xs">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(minQty, q - 1))}
                  disabled={quantity <= minQty}
                  className="p-2.5 text-sugam-muted hover:text-sugam-plum hover:bg-sugam-bg transition-colors disabled:opacity-30"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-xs font-bold text-sugam-text min-w-[36px] text-center">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(availableStock, q + 1))}
                  disabled={quantity >= availableStock}
                  className="p-2.5 text-sugam-muted hover:text-sugam-plum hover:bg-sugam-bg transition-colors disabled:opacity-30"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              {minQty > 1 && (
                <span className="text-[11px] text-sugam-muted">
                  (Min order: {minQty})
                </span>
              )}
            </div>

            {/* Main Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!isAvailable || isUpdating}
                className={`flex-1 flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl font-bold text-sm transition-all shadow-sm ${
                  justAdded
                    ? 'bg-emerald-600 text-white'
                    : !isAvailable
                    ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
                    : 'bg-sugam-plum hover:bg-sugam-plum-dark text-white active:scale-98'
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="w-5 h-5" />
                    <span>Added to Cart!</span>
                  </>
                ) : !isAvailable ? (
                  <span>Out of Stock</span>
                ) : (
                  <>
                    <ShoppingBag className="w-5 h-5" />
                    <span>Add to Cart • {formatMoney(currentPrice * quantity, currency)}</span>
                  </>
                )}
              </button>

              <Link
                href="/cart"
                className="inline-flex items-center justify-center px-5 py-3.5 rounded-xl border border-sugam-border hover:bg-sugam-bg text-sugam-plum text-sm font-bold transition-colors"
              >
                View Cart
              </Link>
            </div>

            {errorMessage && (
              <p className="text-xs text-red-600 flex items-center gap-1.5 mt-2 bg-red-50 p-2.5 rounded-xl">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </p>
            )}

            {justAdded && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl flex items-center justify-between text-xs font-medium">
                <span>Item added to your department store cart.</span>
                <Link href="/cart" className="font-bold underline hover:text-emerald-950">
                  Go to Checkout →
                </Link>
              </div>
            )}
          </div>

          {/* Delivery & Returns Info Accordion */}
          <div className="border border-sugam-border/70 rounded-2xl p-4 bg-white space-y-3 text-xs">
            <div className="flex items-start gap-3">
              <Truck className="w-4 h-4 text-black shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-black">Delivery Across Nigeria</p>
                <p className="text-neutral-500">
                  Standard dispatch in 24–48 hours. Express options available at checkout.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 border-t border-sugam-divider pt-3">
              <RotateCcw className="w-4 h-4 text-black shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-black">Returns & Guarantee</p>
                <p className="text-neutral-500">
                  7-day return guarantee on unworn items with tags attached.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 border-t border-sugam-divider pt-3">
              <ShieldCheck className="w-4 h-4 text-black shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-black">Nile Authorised Merchant</p>
                <p className="text-neutral-500">
                  Prices, promotions and inventory verified in real time.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <ProductReviews productId={product.uuid} productName={product.name} />

      {/* Related Products from same category */}
      {relatedProducts.length > 0 && (
        <section className="mt-12">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg sm:text-xl font-bold text-black uppercase tracking-tight">
              More from {product.category?.name || 'this department'}
            </h2>
            {product.category && (
              <Link
                href={`/search?category=${encodeURIComponent(product.category.uuid)}`}
                className="text-xs font-bold text-black hover:underline"
              >
                View all →
              </Link>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.uuid} product={rel} currency={currency} />
            ))}
          </div>
        </section>
      )}

      {/* Size Guide Modal */}
      <SizeGuideModal
        isOpen={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        sizeGuide={sizeGuide}
      />

      {/* Mobile Sticky Purchase Action (Never covers bottom navigation!) */}
      {/* Placed above mobile bottom nav: bottom-14 so it sits right above bottom bar */}
      <div className="md:hidden fixed bottom-14 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-sugam-divider p-3 shadow-lg flex items-center gap-3">
        <div className="flex flex-col">
          <span className="text-[10px] text-sugam-muted uppercase font-bold">Total</span>
          <span className="text-base font-black text-sugam-plum">
            {formatMoney(currentPrice * quantity, currency)}
          </span>
        </div>

        <button
          onClick={handleAddToCart}
          disabled={!isAvailable || isUpdating}
          className={`flex-1 py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-all ${
            justAdded
              ? 'bg-emerald-600 text-white'
              : !isAvailable
              ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
              : 'bg-sugam-plum text-white active:scale-95'
          }`}
        >
          {justAdded ? (
            <>
              <Check className="w-4 h-4" />
              <span>Added!</span>
            </>
          ) : !isAvailable ? (
            <span>Sold Out</span>
          ) : (
            <>
              <ShoppingBag className="w-4 h-4" />
              <span>Add to Cart</span>
            </>
          )}
        </button>

        <Link
          href="/cart"
          className="p-3 rounded-xl border border-sugam-border text-sugam-plum bg-sugam-bg shrink-0"
          aria-label="View Cart"
        >
          <ShoppingBag className="w-5 h-5" />
        </Link>
      </div>
    </div>
  );
}
