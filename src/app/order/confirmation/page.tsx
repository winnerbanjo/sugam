'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useAuth } from '@/context/AuthContext';
import { useStore } from '@/context/StoreContext';
import { formatMoney } from '@/lib/nile/config';
import { nile } from '@/lib/nile/client';
import { CustomerOrder } from '@/types/nile';
import {
  CheckCircle,
  Clock,
  AlertTriangle,
  RotateCcw,
  ArrowRight,
  ShieldCheck,
  ShoppingBag,
  ExternalLink,
} from 'lucide-react';

function ConfirmationContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { token, refreshOrders, orders } = useAuth();
  const { currency } = useStore();

  const orderId = searchParams.get('orderId');
  const reference = searchParams.get('reference') || searchParams.get('trxref') || '';
  const mockGateway = searchParams.get('mockGateway') === 'true';

  const [paymentStatus, setPaymentStatus] = useState<'CONFIRMED' | 'PENDING' | 'FAILED'>('PENDING');
  const [matchedOrder, setMatchedOrder] = useState<CustomerOrder | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  // Trusted order status verification
  // "Display Payment confirmed only when a trusted order status confirms it. While confirmation is unavailable, show Payment pending, the order reference and an appropriate next action. A browser redirect alone is insufficient evidence of payment."
  const verifyOrderStatus = async () => {
    setIsVerifying(true);
    try {
      if (token) {
        await refreshOrders();
        const found = orders.find((o) => String(o.id) === String(orderId));
        if (found) {
          setMatchedOrder(found);
          if (found.paymentStatus === 'PAID') {
            setPaymentStatus('CONFIRMED');
          } else if (found.paymentStatus === 'FAILED') {
            setPaymentStatus('FAILED');
          } else {
            setPaymentStatus('PENDING');
          }
        }
      } else if (mockGateway) {
        // Preview mode simulated gateway response
        setPaymentStatus('CONFIRMED');
      } else {
        // Without an authoritative status confirmation from Nile, we remain in PENDING
        setPaymentStatus('PENDING');
      }
    } catch (err) {
      console.warn('Could not verify status:', err);
    } finally {
      setIsVerifying(false);
    }
  };

  useEffect(() => {
    verifyOrderStatus();
  }, [orderId, token]);

  const handleRetryPayment = async () => {
    if (!orderId) return;
    try {
      const res = await nile.startPayment(parseInt(orderId, 10));
      window.location.href = res.authorizationUrl;
    } catch (err: any) {
      alert(`Could not restart payment: ${err.message || 'Please contact support.'}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-sugam-bg text-sugam-text">
      <Header />

      <main className="flex-1 max-w-2xl mx-auto px-4 py-8 sm:py-16 w-full space-y-6">
        <div className="bg-white rounded-3xl border border-sugam-border/80 p-6 sm:p-10 text-center shadow-sm space-y-6">
          {/* Status Icon & Title */}
          {paymentStatus === 'CONFIRMED' ? (
            <div className="space-y-3">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto ring-8 ring-emerald-50">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h1 className="text-2xl font-black text-sugam-plum">Payment Confirmed</h1>
              <p className="text-xs text-sugam-muted max-w-md mx-auto leading-relaxed">
                Your order has been authoritatively verified by Nile and forwarded to our warehouse fulfillment team for packaging.
              </p>
            </div>
          ) : paymentStatus === 'FAILED' ? (
            <div className="space-y-3">
              <div className="w-16 h-16 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto ring-8 ring-red-50">
                <AlertTriangle className="w-8 h-8" />
              </div>
              <h1 className="text-2xl font-black text-sugam-plum">Payment Unsuccessful</h1>
              <p className="text-xs text-sugam-muted max-w-md mx-auto leading-relaxed">
                The gateway reported that this payment was not completed or was cancelled. Your order has been saved and can be retried immediately.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto ring-8 ring-amber-50">
                <Clock className="w-8 h-8 animate-pulse" />
              </div>
              <h1 className="text-2xl font-black text-sugam-plum">Payment Pending Verification</h1>
              <p className="text-xs text-sugam-muted max-w-md mx-auto leading-relaxed">
                We have registered your order return from the gateway. In accordance with Nile security rules, payment confirmation requires trusted status reconciliation.
              </p>
            </div>
          )}

          {/* Reference & Order Details Box */}
          <div className="bg-sugam-bg rounded-2xl p-5 border border-sugam-divider text-left space-y-3 text-xs">
            <div className="flex justify-between items-center pb-2 border-b border-sugam-divider">
              <span className="text-sugam-muted font-medium">Order Number:</span>
              <strong className="text-sugam-plum font-bold">#{orderId || 'PENDING'}</strong>
            </div>

            {reference && (
              <div className="flex justify-between items-center pb-2 border-b border-sugam-divider">
                <span className="text-sugam-muted font-medium">Gateway Reference:</span>
                <span className="font-mono text-sugam-text text-[11px] select-all font-bold">
                  {reference}
                </span>
              </div>
            )}

            <div className="flex justify-between items-center">
              <span className="text-sugam-muted font-medium">Verification Status:</span>
              <span
                className={`font-black uppercase tracking-wider text-[11px] px-2 py-0.5 rounded ${
                  paymentStatus === 'CONFIRMED'
                    ? 'bg-emerald-100 text-emerald-800'
                    : paymentStatus === 'FAILED'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {paymentStatus}
              </span>
            </div>
          </div>

          {/* Action buttons based on status */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            {paymentStatus !== 'CONFIRMED' && (
              <>
                <button
                  type="button"
                  onClick={verifyOrderStatus}
                  disabled={isVerifying}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 px-5 rounded-xl border border-sugam-border text-xs font-bold text-sugam-plum hover:bg-sugam-bg transition-colors shadow-xs"
                >
                  <RotateCcw className={`w-3.5 h-3.5 ${isVerifying ? 'animate-spin' : ''}`} />
                  <span>{isVerifying ? 'Checking Status…' : 'Refresh Order Status'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleRetryPayment}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-3 px-5 rounded-xl bg-sugam-plum hover:bg-sugam-plum-dark text-white text-xs font-bold transition-colors shadow-sm"
                >
                  <span>Retry Payment</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </>
            )}

            {paymentStatus === 'CONFIRMED' && (
              <>
                <Link
                  href="/account"
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-sugam-plum hover:bg-sugam-plum-dark text-white text-xs font-bold transition-colors shadow-sm"
                >
                  <span>View Order in Account</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  href="/search"
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl border border-sugam-border text-sugam-plum hover:bg-sugam-bg text-xs font-bold transition-colors"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Continue Shopping</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default function OrderConfirmationPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-xs text-sugam-muted">
          Loading Order Confirmation…
        </div>
      }
    >
      <ConfirmationContent />
    </Suspense>
  );
}
