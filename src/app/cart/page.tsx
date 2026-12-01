'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { BottomNav } from '@/components/layout/BottomNav';
import { Footer } from '@/components/layout/Footer';
import { useCart } from '@/context/CartContext';
import { useStore } from '@/context/StoreContext';
import { formatMoney, parseImageUrl } from '@/lib/nile/config';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  X,
  Truck,
} from 'lucide-react';

export default function CartPage() {
  const router = useRouter();
  const {
    cart,
    itemCount,
    isLoading,
    isUpdating,
    updateQuantity,
    removeItem,
    clearCart,
    reconcileNotice,
    dismissReconcileNotice,
  } = useCart();
  const { currency, store } = useStore();

  const freeShippingThreshold = store?.settings?.shipping?.freeShippingThreshold;
  const subtotal = cart?.total || 0;
  const qualifiesForFreeShipping = freeShippingThreshold != null && subtotal >= freeShippingThreshold;
  const amountToFreeShipping = freeShippingThreshold != null ? Math.max(0, freeShippingThreshold - subtotal) : 0;

  return (
    <div className="min-h-screen flex flex-col bg-sugam-bg text-sugam-text">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 w-full py-6 sm:py-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-sugam-divider">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-black tracking-tight flex items-center gap-2 uppercase">
              <ShoppingBag className="w-7 h-7 text-black" />
              <span>Shopping Cart</span>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-black text-white">
                {itemCount} {itemCount === 1 ? 'item' : 'items'}
              </span>
            </h1>
            <p className="text-xs text-neutral-500 mt-0.5">
              Live server-side cart synchronized with Nile inventory authority.
            </p>
          </div>

          {cart && cart.items.length > 0 && (
            <button
              onClick={() => clearCart()}
              disabled={isUpdating}
              className="text-xs font-semibold text-red-600 hover:text-red-700 flex items-center gap-1 self-start sm:self-auto py-1 px-2 rounded-lg hover:bg-red-50 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Cart</span>
            </button>
          )}
        </div>

        {/* Nile Reconcile Notice if pricing or stock changed */}
        {reconcileNotice && (
          <div className="bg-amber-50 border border-amber-200 text-amber-900 p-4 rounded-2xl flex items-start justify-between gap-3 text-xs sm:text-sm">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Catalog Price Reconciliation</p>
                <p className="text-amber-800 text-xs mt-0.5">{reconcileNotice}</p>
              </div>
            </div>
            <button
              onClick={dismissReconcileNotice}
              className="text-amber-600 hover:text-amber-900 p-1 rounded-full shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Free Shipping Progress Indicator */}
        {subtotal > 0 && freeShippingThreshold != null && freeShippingThreshold > 0 && (
          <div className="bg-white rounded-2xl border border-neutral-200 p-4">
            <div className="flex items-center gap-2 text-xs font-bold mb-2">
              <Truck className="w-4 h-4 text-black" />
              {qualifiesForFreeShipping ? (
                <span className="text-black font-semibold">
                  ✓ Order qualifies for Free Nationwide Delivery.
                </span>
              ) : (
                <span className="text-black">
                  Add{' '}
                  <strong className="text-black underline font-black">
                    {formatMoney(amountToFreeShipping, currency)}
                  </strong>{' '}
                  more to unlock Free Delivery (Threshold: {formatMoney(freeShippingThreshold, currency)})
                </span>
              )}
            </div>
            <div className="w-full bg-neutral-100 rounded-full h-2 overflow-hidden border border-neutral-200">
              <div
                className="bg-black h-full rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100))}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Cart State: Empty or Line Items Grid */}
        {isLoading ? (
          <div className="py-20 text-center">
            <div className="w-10 h-10 border-4 border-sugam-plum/20 border-t-sugam-plum rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs font-bold text-sugam-muted">Retrieving cart session…</p>
          </div>
        ) : !cart || cart.items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-sugam-border p-10 sm:p-16 text-center max-w-md mx-auto space-y-4">
            <div className="w-16 h-16 rounded-full bg-sugam-bg text-sugam-muted flex items-center justify-center mx-auto">
              <ShoppingBag className="w-8 h-8 opacity-50" />
            </div>
            <h2 className="text-lg font-bold text-sugam-plum">Your cart is empty</h2>
            <p className="text-xs text-sugam-muted leading-relaxed">
              Explore SUGAM&apos;s department catalogue and add your favourite fashion, electronics and home essentials.
            </p>
            <div className="pt-2">
              <Link
                href="/search"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-sugam-plum hover:bg-sugam-plum-dark text-white text-xs font-bold transition-all shadow-sm"
              >
                <span>Start Shopping</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Line Items List */}
            <div className="lg:col-span-8 space-y-4">
              {cart.items.map((line) => {
                const variantLabel = line.variant
                  ? line.variant.attributes.map((a) => a.attribute.name).join(' · ')
                  : null;
                const lineTotal = line.price * line.quantity;
                const photo = parseImageUrl(line.product?.imageUrl);

                return (
                  <div
                    key={`${line.productId}-${line.variantID || 'default'}`}
                    className="bg-white rounded-2xl border border-sugam-border/70 p-4 sm:p-5 flex gap-4 transition-all hover:border-sugam-plum/30 shadow-xs"
                  >
                    {/* Item Image */}
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-sugam-bg overflow-hidden border border-sugam-divider shrink-0">
                      {photo ? (
                        <img
                          src={photo}
                          alt={line.product?.name || 'Product'}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs font-bold text-sugam-muted">
                          SUGAM
                        </div>
                      )}
                    </div>

                    {/* Item Info & Actions */}
                    <div className="flex-1 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link
                            href={`/product/${line.productId}`}
                            className="text-xs sm:text-sm font-bold text-sugam-text hover:text-sugam-plum line-clamp-2 leading-snug"
                          >
                            {line.product?.name || 'Department Item'}
                          </Link>

                          {/* Variant Distinction */}
                          {variantLabel && (
                            <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-sugam-bg border border-sugam-border text-[11px] font-semibold text-sugam-plum">
                              Option: {variantLabel}
                            </span>
                          )}

                          {/* Customization notes */}
                          {line.customizationData?.notes && (
                            <p className="text-[11px] text-sugam-muted mt-1 italic">
                              Note: &ldquo;{line.customizationData.notes}&rdquo;
                            </p>
                          )}
                        </div>

                        {/* Line Delete Button */}
                        <button
                          type="button"
                          onClick={() => removeItem(line.productId, line.variantID)}
                          disabled={isUpdating}
                          className="text-sugam-muted hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                          title="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Pricing & Quantity Controls */}
                      <div className="flex items-center justify-between gap-3 mt-3 pt-2 border-t border-sugam-divider/60">
                        <div className="flex items-center border border-sugam-border rounded-xl bg-sugam-bg overflow-hidden">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity({
                                productId: line.productId,
                                quantity: line.quantity - 1,
                                isVariant: Boolean(line.variantID),
                                variantId: line.variantID,
                              })
                            }
                            disabled={isUpdating}
                            className="p-1.5 sm:p-2 text-sugam-muted hover:text-sugam-plum hover:bg-white transition-colors"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3 text-xs font-bold text-sugam-text min-w-[28px] text-center">
                            {line.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity({
                                productId: line.productId,
                                quantity: line.quantity + 1,
                                isVariant: Boolean(line.variantID),
                                variantId: line.variantID,
                              })
                            }
                            disabled={isUpdating}
                            className="p-1.5 sm:p-2 text-sugam-muted hover:text-sugam-plum hover:bg-white transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="text-right">
                          <span className="text-sm sm:text-base font-black text-sugam-plum">
                            {formatMoney(lineTotal, currency)}
                          </span>
                          {line.quantity > 1 && (
                            <p className="text-[10px] text-sugam-muted">
                              {formatMoney(line.price, currency)} each
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right: Order Summary Card */}
            <div className="lg:col-span-4 bg-white rounded-2xl border border-sugam-border/70 p-6 space-y-4 shadow-sm sticky top-24">
              <h2 className="text-base font-bold text-sugam-plum pb-3 border-b border-sugam-divider">
                Order Summary
              </h2>

              <div className="space-y-2.5 text-xs text-sugam-text">
                <div className="flex items-center justify-between">
                  <span className="text-sugam-muted">Items Subtotal</span>
                  <span className="font-bold">{formatMoney(subtotal, currency)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sugam-muted">Estimated Delivery</span>
                  <span className="font-bold">
                    {freeShippingThreshold != null && qualifiesForFreeShipping ? (
                      <span className="text-emerald-700">FREE</span>
                    ) : (
                      'Calculated at checkout'
                    )}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sugam-muted">
                  <span>Store promotions</span>
                  <span className="text-emerald-700 font-semibold">Included</span>
                </div>
              </div>

              <div className="border-t border-sugam-divider pt-3 flex items-baseline justify-between">
                <div>
                  <span className="text-sm font-extrabold text-sugam-plum">Subtotal</span>
                  <p className="text-[10px] text-sugam-muted">Final total computed at checkout</p>
                </div>
                <span className="text-xl font-black text-sugam-plum tracking-tight">
                  {formatMoney(subtotal, currency)}
                </span>
              </div>

              <Link
                href="/checkout"
                className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-sugam-plum hover:bg-sugam-plum-dark text-white text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all active:scale-98"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <div className="pt-2 text-center text-[11px] text-neutral-500 flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-black shrink-0" />
                <span>Nile Verified Authoritative Checkout</span>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
}
