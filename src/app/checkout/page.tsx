'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useStore } from '@/context/StoreContext';
import { formatMoney, parseImageUrl } from '@/lib/nile/config';
import { nile } from '@/lib/nile/client';
import { CheckoutResponseObject } from '@/types/nile';
import {
  ShieldCheck,
  Truck,
  CreditCard,
  Lock,
  ArrowRight,
  AlertCircle,
  RotateCcw,
  CheckCircle,
} from 'lucide-react';

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, cartId, itemCount, clearCart } = useCart();
  const { customer, isAuthenticated } = useAuth();
  const { store, currency } = useStore();

  // Contact & Delivery Form
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [country, setCountry] = useState(store?.contact?.country || '');

  // Authoritative Delivery Fee calculation
  // "Where delivery rates require merchant configuration, make that a launch dependency. Never silently default an unknown delivery charge to zero."
  const shippingSettings = store?.settings?.shipping;
  const subtotal = cart?.total || 0;
  const shippingConfigured = Boolean(
    shippingSettings && (!shippingSettings.feeActive || shippingSettings.defaultShippingFee !== undefined)
  );
  const freeThreshold = shippingSettings?.freeShippingThreshold;
  const shippingFee = !shippingSettings?.feeActive
    ? 0
    : freeThreshold != null && subtotal >= freeThreshold
      ? 0
      : shippingSettings?.defaultShippingFee ?? null;
  const expectedGrandTotal = subtotal + (shippingFee ?? 0);

  // Checkout workflow state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<CheckoutResponseObject | null>(null);
  const [priceMismatchModal, setPriceMismatchModal] = useState<{
    reviewedTotal: number;
    authoritativeTotal: number;
  } | null>(null);

  // Prefill details for signed-in customer
  useEffect(() => {
    if (customer) {
      if (customer.fullName && !fullName) setFullName(customer.fullName);
      if (customer.email && !email) setEmail(customer.email);
      if (customer.phone && !phone) setPhone(customer.phone);
    }
  }, [customer]);

  // If cart is empty on direct navigation
  if (!cart || cart.items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col bg-sugam-bg text-sugam-text">
        <Header />
        <main className="flex-1 max-w-md mx-auto px-4 py-24 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-sugam-bg text-sugam-muted flex items-center justify-center mx-auto">
            <Lock className="w-8 h-8 opacity-40" />
          </div>
          <h1 className="text-xl font-bold text-sugam-plum">Checkout is Empty</h1>
          <p className="text-xs text-sugam-muted">
            Please add items to your cart before proceeding to checkout.
          </p>
          <Link
            href="/search"
            className="inline-block px-6 py-2.5 rounded-xl bg-sugam-plum text-white text-xs font-bold"
          >
            Explore Catalogue
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  // 1. Submit Checkout & Start Payment
  const handleSubmitCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cartId || cart.items.length === 0) return;

    if (!fullName.trim() || !email.trim() || !phone.trim() || !address.trim()) {
      setErrorMessage('Please complete all contact and delivery address fields.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      // Step 1: Create Order via POST /storefront/v1/checkout
      const checkoutPayload = {
        customerFullName: fullName.trim(),
        customerEmail: email.trim(),
        customerPhone: phone.trim(),
        customerCity: city.trim(),
        customerState: state.trim(),
        customerCountry: country.trim(),
        cartId,
        currency,
        salesChannel: 'Headless-SUGAM',
        items: cart.items.map((line) => {
          const variantName = line.variant
            ? line.variant.attributes.map((a) => `${a.productAttribute.name}: ${a.attribute.name}`).join(', ')
            : undefined;

          return {
            productId: line.productId,
            productName: line.product?.name || 'Department Item',
            productPrice: line.price,
            quantity: line.quantity,
            productImage: line.product?.imageUrl || undefined,
            variantName,
            variantId: line.variantID || undefined,
          };
        }),
        shippingFee: shippingFee ?? 0,
        shippingAddress: `${address.trim()}, ${city.trim()}, ${state.trim()}`,
        subtotalAmount: subtotal,
        grandTotal: expectedGrandTotal,
      };

      const orderResponse = await nile.createCheckout(checkoutPayload);
      setCreatedOrder(orderResponse);

      // Step 2: Check if Nile authoritative total differs from what shopper reviewed
      if (orderResponse.grandTotal !== expectedGrandTotal) {
        setPriceMismatchModal({
          reviewedTotal: expectedGrandTotal,
          authoritativeTotal: orderResponse.grandTotal,
        });
        setIsSubmitting(false);
        return;
      }

      // Step 3: Initiate Payment with POST /storefront/v1/checkout/:orderId/payment
      await proceedToPayment(orderResponse.id);
    } catch (err: any) {
      console.error('Checkout error:', err);
      setErrorMessage(
        err.message || 'We could not complete your order submission. Please review your details and retry.'
      );
      setIsSubmitting(false);
    }
  };

  const proceedToPayment = async (orderId: number) => {
    setIsSubmitting(true);
    try {
      const paymentInit = await nile.startPayment(orderId);
      // Clear client cart since order has been created
      if (cartId) {
        await clearCart();
      }
      // Redirect to authorization URL
      window.location.href = paymentInit.authorizationUrl;
    } catch (paymentErr: any) {
      console.error('Payment initiation error:', paymentErr);
      setErrorMessage(
        `Order #${orderId} was created, but payment initialization failed: ${paymentErr.message || 'Gateway error'}. You can retry payment directly.`
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-sugam-bg text-sugam-text">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 w-full py-6 sm:py-10 space-y-6">
        {/* Checkout Header */}
        <div className="flex items-center justify-between pb-4 border-b border-sugam-divider">
          <div>
            <div className="flex items-center gap-2 text-xs text-sugam-muted mb-1">
              <Link href="/cart" className="hover:text-sugam-plum">
                Cart
              </Link>
              <span>/</span>
              <span className="text-sugam-text font-bold">Secure Checkout</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-sugam-plum tracking-tight flex items-center gap-2">
              <Lock className="w-6 h-6 text-sugam-plum" />
              <span>Checkout</span>
            </h1>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Encrypted SSL</span>
          </div>
        </div>

        {/* Error Notice */}
        {errorMessage && (
          <div className="bg-red-50 border border-red-200 text-red-900 p-4 rounded-2xl flex items-start justify-between gap-3 text-xs sm:text-sm">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Checkout Notice</p>
                <p className="text-red-800 text-xs mt-0.5">{errorMessage}</p>
                {createdOrder && (
                  <button
                    type="button"
                    onClick={() => proceedToPayment(createdOrder.id)}
                    className="mt-2 px-3 py-1.5 rounded-lg bg-sugam-plum text-white text-xs font-bold inline-flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Retry Payment for Order #{createdOrder.id}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmitCheckout} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Form: Contact & Shipping Details */}
          <div className="lg:col-span-7 space-y-6">
            {/* 1. Contact Details */}
            <div className="bg-white rounded-2xl border border-sugam-border/70 p-6 space-y-4 shadow-xs">
              <div className="flex items-center justify-between pb-3 border-b border-sugam-divider">
                <h2 className="text-sm font-bold uppercase tracking-wider text-sugam-plum">
                  1. Contact Information
                </h2>
                {!isAuthenticated && (
                  <Link href="/account" className="text-xs font-bold text-black hover:underline">
                    Have an account? Sign in
                  </Link>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-sugam-text mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Adaobi Okafor"
                    className="w-full text-xs p-3 rounded-xl border border-sugam-border bg-sugam-bg focus:bg-white focus:border-sugam-plum outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-sugam-text mb-1">
                    Email Address (for order receipts & tracking) *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ada@example.com"
                    className="w-full text-xs p-3 rounded-xl border border-sugam-border bg-sugam-bg focus:bg-white focus:border-sugam-plum outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-sugam-text mb-1">
                    Phone Number (for dispatch driver) *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+234 801 234 5678"
                    className="w-full text-xs p-3 rounded-xl border border-sugam-border bg-sugam-bg focus:bg-white focus:border-sugam-plum outline-none"
                  />
                </div>
              </div>
            </div>

            {/* 2. Delivery Address */}
            <div className="bg-white rounded-2xl border border-sugam-border/70 p-6 space-y-4 shadow-xs">
              <h2 className="text-sm font-bold uppercase tracking-wider text-sugam-plum pb-3 border-b border-sugam-divider">
                2. Delivery Destination
              </h2>

              <div className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-sugam-text mb-1">
                    Street Address & House/Flat Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="14 Adeola Odeku Street, Victoria Island"
                    className="w-full text-xs p-3 rounded-xl border border-sugam-border bg-sugam-bg focus:bg-white focus:border-sugam-plum outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-sugam-text mb-1">City *</label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full text-xs p-3 rounded-xl border border-sugam-border bg-sugam-bg focus:bg-white focus:border-sugam-plum outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-sugam-text mb-1">State *</label>
                    <input
                      type="text"
                      required
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="w-full text-xs p-3 rounded-xl border border-sugam-border bg-sugam-bg focus:bg-white focus:border-sugam-plum outline-none"
                    />
                  </div>

                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-xs font-bold text-sugam-text mb-1">Country</label>
                    <select
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full text-xs p-3 rounded-xl border border-sugam-border bg-sugam-bg focus:bg-white focus:border-sugam-plum outline-none"
                    >
                      <option value="NG">Nigeria (NG)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-sugam-text mb-1">
                    Delivery Zone & Rate
                  </label>
                  <div className="p-3 rounded-xl border border-sugam-border bg-sugam-bg flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <Truck className="w-4 h-4 text-black" />
                      <span className="font-semibold text-sugam-plum">{shippingConfigured ? 'Nile store delivery settings' : 'Rate unavailable'}</span>
                    </div>
                    <span className="font-black text-sugam-plum">
                      {!shippingConfigured ? 'Unavailable' : shippingFee === 0 ? 'FREE' : formatMoney(shippingFee, currency)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Payment Method Information */}
            <div className="bg-white rounded-2xl border border-sugam-border/70 p-6 space-y-3 shadow-xs">
              <h2 className="text-sm font-bold uppercase tracking-wider text-sugam-plum pb-3 border-b border-sugam-divider">
                3. Payment Processing
              </h2>

              <div className="p-3.5 rounded-xl border border-sugam-plum bg-sugam-plum/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CreditCard className="w-5 h-5 text-sugam-plum" />
                  <div>
                    <p className="text-xs font-bold text-sugam-plum">Nile Connected Gateway (Paystack)</p>
                    <p className="text-[11px] text-sugam-muted">
                      Pay safely via Card, Bank Transfer, Apple Pay, or USSD
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-sugam-plum text-white">
                  Authorised
                </span>
              </div>
            </div>
          </div>

          {/* Right Summary: Itemised Overview & Authoritative Totals */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-sugam-border/70 p-6 space-y-4 shadow-sm sticky top-24">
            <h2 className="text-base font-bold text-sugam-plum pb-3 border-b border-sugam-divider">
              Order Items ({itemCount})
            </h2>

            {/* Itemised Mini-List */}
            <div className="max-h-60 overflow-y-auto no-scrollbar divide-y divide-sugam-divider">
              {cart.items.map((line) => {
                const variantLabel = line.variant
                  ? line.variant.attributes.map((a) => a.attribute.name).join(' · ')
                  : null;

                return (
                  <div key={`${line.productId}-${line.variantID || 'def'}`} className="py-2.5 flex items-center gap-3 text-xs">
                    <div className="w-12 h-12 rounded-lg bg-sugam-bg overflow-hidden border border-sugam-divider shrink-0">
                      {parseImageUrl(line.product?.imageUrl) ? (
                        <img src={parseImageUrl(line.product?.imageUrl)} alt={line.product?.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center font-bold text-[10px] text-sugam-muted">
                          SUGAM
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sugam-text truncate">{line.product?.name}</p>
                      {variantLabel && <p className="text-[10px] text-sugam-muted">{variantLabel}</p>}
                      <p className="text-[10px] text-sugam-muted">Qty: {line.quantity}</p>
                    </div>
                    <span className="font-black text-sugam-plum shrink-0">
                      {formatMoney(line.price * line.quantity, currency)}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Calculations Breakdown */}
            <div className="border-t border-sugam-divider pt-4 space-y-2.5 text-xs text-sugam-text">
              <div className="flex items-center justify-between">
                <span className="text-sugam-muted">Items Subtotal</span>
                <span className="font-bold">{formatMoney(subtotal, currency)}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sugam-muted">Applicable Delivery Fee</span>
                <span className="font-bold text-sugam-plum">
                  {!shippingConfigured ? 'Unavailable' : shippingFee === 0 ? <span className="text-emerald-700">FREE</span> : formatMoney(shippingFee, currency)}
                </span>
              </div>

              <div className="border-t border-sugam-divider pt-3 flex items-baseline justify-between">
                <div>
                  <span className="text-sm font-extrabold text-sugam-plum">Grand Total</span>
                  <p className="text-[10px] text-sugam-muted">Authoritative Nile verification</p>
                </div>
                <span className="text-2xl font-black text-sugam-plum tracking-tight">
                  {formatMoney(expectedGrandTotal, currency)}
                </span>
              </div>
            </div>

            {/* Commit & Pay Button */}
            <button
              type="submit"
              disabled={isSubmitting || !shippingConfigured}
              className="w-full flex items-center justify-center gap-2 py-4 px-6 rounded-xl bg-sugam-plum hover:bg-sugam-plum-dark text-white text-sm font-bold shadow-md hover:shadow-lg transition-all disabled:opacity-50 active:scale-98"
            >
              {isSubmitting ? (
                <span>Connecting to Payment Gateway…</span>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Pay Now • {formatMoney(expectedGrandTotal, currency)}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
            {!shippingConfigured && (
              <p className="text-xs text-amber-800 text-center">Nile has not configured a delivery rate for this store. Checkout is unavailable until the merchant adds shipping settings.</p>
            )}

            <p className="text-[11px] text-sugam-muted text-center pt-2 leading-relaxed">
              By confirming, your order will be provisioned directly in Nile and you will be transferred to complete secure card or transfer authentication.
            </p>
          </div>
        </form>

        {/* Price Mismatch Modal (If Nile recomputed a different total) */}
        {priceMismatchModal && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 border border-sugam-border shadow-2xl">
              <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-center text-sugam-plum">
                Authoritative Total Adjusted
              </h3>
              <p className="text-xs text-sugam-muted text-center leading-relaxed">
                Nile re-calculated your order against the catalog price authority. The revised grand total is shown below for your review before you commit to payment:
              </p>

              <div className="bg-sugam-bg p-4 rounded-xl border border-sugam-divider space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-sugam-muted">Reviewed amount:</span>
                  <span className="line-through">{formatMoney(priceMismatchModal.reviewedTotal, currency)}</span>
                </div>
                <div className="flex justify-between font-bold text-sm text-black">
                  <span>Authoritative amount:</span>
                  <span className="text-black font-black">{formatMoney(priceMismatchModal.authoritativeTotal, currency)}</span>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPriceMismatchModal(null)}
                  className="flex-1 py-2.5 rounded-xl border border-sugam-border text-xs font-bold text-sugam-muted hover:bg-sugam-bg"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (createdOrder) proceedToPayment(createdOrder.id);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-sugam-plum text-white text-xs font-bold hover:bg-sugam-plum-dark"
                >
                  Accept & Pay Revised Amount
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
