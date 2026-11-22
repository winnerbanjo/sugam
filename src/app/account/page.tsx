'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { BottomNav } from '@/components/layout/BottomNav';
import { Footer } from '@/components/layout/Footer';
import { useAuth } from '@/context/AuthContext';
import { useStore } from '@/context/StoreContext';
import { formatMoney } from '@/lib/nile/config';
import {
  User,
  Mail,
  KeyRound,
  Package,
  RotateCcw,
  LogOut,
  CheckCircle,
  AlertCircle,
  Clock,
  ArrowRight,
  ShieldCheck,
  Calendar,
} from 'lucide-react';

export default function AccountPage() {
  const { customer, orders, isAuthenticated, isLoading, sendOtp, verifyOtp, signOut, refreshOrders } =
    useAuth();
  const { currency } = useStore();

  // OTP Flow state
  const [emailInput, setEmailInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [step, setStep] = useState<'ENTER_EMAIL' | 'ENTER_OTP'>('ENTER_EMAIL');
  const [resendTimer, setResendTimer] = useState(0);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccessNotice, setAuthSuccessNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Timer countdown for resending OTP
  useEffect(() => {
    let interval: any = null;
    if (resendTimer > 0) {
      interval = setInterval(() => setResendTimer((t) => t - 1), 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [resendTimer]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) return;

    setIsSubmitting(true);
    setAuthError(null);
    setAuthSuccessNotice(null);

    try {
      const res = await sendOtp(emailInput.trim());
      setStep('ENTER_OTP');
      setResendTimer(60); // 60s cooldown
      setAuthSuccessNotice(res.message || `We sent a 6-digit login code to ${emailInput.trim()}`);
    } catch (err: any) {
      setAuthError(err.message || 'Could not send verification code. Please check your email.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpInput.trim()) return;

    setIsSubmitting(true);
    setAuthError(null);

    const result = await verifyOtp(emailInput.trim(), otpInput.trim());
    if (!result.success) {
      setAuthError(result.error || 'Invalid or expired code. Please request a new code.');
      setIsSubmitting(false);
    } else {
      setIsSubmitting(false);
      setStep('ENTER_EMAIL');
      setOtpInput('');
    }
  };

  const handleResend = async () => {
    if (resendTimer > 0 || isSubmitting) return;
    setIsSubmitting(true);
    setAuthError(null);

    try {
      const res = await sendOtp(emailInput.trim());
      setResendTimer(60);
      setAuthSuccessNotice(res.message || 'A fresh login code has been sent.');
    } catch (err: any) {
      setAuthError(err.message || 'Failed to resend code.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-sugam-bg text-sugam-text">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 w-full py-6 sm:py-10 space-y-6">
        {isLoading ? (
          <div className="py-24 text-center">
            <div className="w-10 h-10 border-4 border-sugam-plum/20 border-t-sugam-plum rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs font-bold text-sugam-muted">Authenticating customer session…</p>
          </div>
        ) : !isAuthenticated ? (
          /* Sign In Screen (Email OTP Flow) */
          <div className="max-w-md mx-auto bg-white rounded-3xl border border-sugam-border/70 p-6 sm:p-8 shadow-sm space-y-5">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 rounded-full bg-neutral-100 text-black border border-neutral-200 flex items-center justify-center mx-auto mb-2">
                <KeyRound className="w-7 h-7" />
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-black uppercase tracking-tight">
                {step === 'ENTER_EMAIL' ? 'Customer Sign In' : 'Enter Verification Code'}
              </h1>
              <p className="text-xs text-sugam-muted leading-relaxed">
                {step === 'ENTER_EMAIL'
                  ? 'Access your profile and order history using Nile passwordless email login.'
                  : `Enter the 6-digit code sent to ${emailInput}.`}
              </p>
            </div>

            {authSuccessNotice && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl text-xs flex items-center gap-2">
                <CheckCircle className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{authSuccessNotice}</span>
              </div>
            )}

            {authError && (
              <div className="bg-red-50 border border-red-200 text-red-800 p-3 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{authError}</span>
              </div>
            )}

            {step === 'ENTER_EMAIL' ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-sugam-text mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="e.g. ada@example.com"
                      className="w-full text-xs p-3 pl-9 rounded-xl border border-sugam-border bg-sugam-bg focus:bg-white focus:border-sugam-plum outline-none"
                    />
                    <Mail className="w-4 h-4 text-sugam-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-4 rounded-xl bg-sugam-plum hover:bg-sugam-plum-dark text-white text-xs font-bold transition-all disabled:opacity-50 shadow-sm"
                >
                  {isSubmitting ? 'Sending Code…' : 'Send Login Code'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-sugam-text mb-1">
                    6-Digit Verification Code
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    required
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="123456"
                    className="w-full text-center text-xl font-mono tracking-widest p-3 rounded-xl border border-sugam-border bg-sugam-bg focus:bg-white focus:border-sugam-plum outline-none font-bold"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || otpInput.length < 6}
                  className="w-full py-3.5 px-4 rounded-xl bg-sugam-plum hover:bg-sugam-plum-dark text-white text-xs font-bold transition-all disabled:opacity-50 shadow-sm"
                >
                  {isSubmitting ? 'Verifying…' : 'Confirm & Sign In'}
                </button>

                <div className="flex items-center justify-between text-xs pt-2">
                  <button
                    type="button"
                    onClick={() => setStep('ENTER_EMAIL')}
                    className="text-sugam-muted hover:text-sugam-text"
                  >
                    Change Email
                  </button>

                  <button
                    type="button"
                    disabled={resendTimer > 0 || isSubmitting}
                    onClick={handleResend}
                    className="text-black font-bold hover:underline disabled:opacity-40"
                  >
                    {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend Code'}
                  </button>
                </div>
              </form>
            )}

            <div className="pt-4 border-t border-sugam-divider text-center text-[11px] text-sugam-muted">
              Powered by Nile passwordless customer authentication infrastructure.
            </div>
          </div>
        ) : (
          /* Signed In Dashboard: Profile & Orders */
          <div className="space-y-8">
            {/* Customer Profile Banner */}
            <div className="bg-white rounded-3xl border border-neutral-200 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-black text-white font-black text-xl flex items-center justify-center shrink-0">
                  {customer?.fullName?.slice(0, 2).toUpperCase() || 'SU'}
                </div>
                <div>
                  <h1 className="text-xl sm:text-2xl font-black text-black uppercase tracking-tight">
                    {customer?.fullName || 'Valued Customer'}
                  </h1>
                  <p className="text-xs text-neutral-500 flex items-center gap-3 mt-0.5">
                    <span>{customer?.email}</span>
                    {customer?.phone && <span>• {customer.phone}</span>}
                  </p>
                </div>
              </div>

              <button
                onClick={signOut}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-neutral-200 hover:bg-red-50 hover:text-red-600 text-xs font-bold transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>

            {/* Order History */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-black flex items-center gap-2 uppercase tracking-tight">
                  <Package className="w-5 h-5 text-black" />
                  <span>Order History</span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-white border border-neutral-200 text-neutral-600">
                    {orders.length}
                  </span>
                </h2>
                <button
                  onClick={refreshOrders}
                  className="text-xs font-bold text-black hover:underline flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Refresh</span>
                </button>
              </div>

              {orders.length === 0 ? (
                <div className="bg-white rounded-2xl border border-neutral-200 p-10 text-center space-y-3">
                  <Package className="w-10 h-10 text-neutral-400 mx-auto" />
                  <p className="text-xs text-neutral-500">
                    You haven&apos;t placed any orders in this department store yet.
                  </p>
                  <Link
                    href="/search"
                    className="inline-block text-xs font-bold text-black hover:underline"
                  >
                    Start Shopping →
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((ord) => (
                    <div
                      key={ord.id}
                      className="bg-white rounded-2xl border border-sugam-border/70 p-5 sm:p-6 space-y-4 shadow-xs"
                    >
                      {/* Order Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-sugam-divider text-xs">
                        <div className="flex items-center gap-2">
                          <strong className="text-sm font-extrabold text-sugam-plum">
                            Order #{ord.id}
                          </strong>
                          <span
                            className={`font-black text-[10px] uppercase px-2 py-0.5 rounded ${
                              ord.paymentStatus === 'PAID'
                                ? 'bg-emerald-100 text-emerald-800'
                                : ord.paymentStatus === 'FAILED'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            Payment: {ord.paymentStatus}
                          </span>
                          <span className="font-semibold text-[10px] uppercase px-2 py-0.5 rounded bg-sugam-bg text-sugam-text">
                            Status: {ord.status}
                          </span>
                        </div>

                        <span className="text-sugam-muted flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(ord.createdAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      </div>

                      {/* Line Items */}
                      <div className="space-y-2">
                        {ord.items.map((it) => (
                          <div
                            key={it.id}
                            className="flex items-center justify-between text-xs py-1"
                          >
                            <span className="text-sugam-text">
                              {it.quantity}x {it.productName}
                            </span>
                            <span className="font-bold text-sugam-plum">
                              {formatMoney(it.productPrice * it.quantity, ord.currency || currency)}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Totals & Reference */}
                      <div className="pt-3 border-t border-sugam-divider flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        {ord.payment?.reference && (
                          <span className="text-sugam-muted font-mono text-[11px]">
                            Ref: {ord.payment.reference}
                          </span>
                        )}

                        <div className="flex items-baseline gap-2 self-end sm:self-auto">
                          <span className="text-sugam-muted font-semibold">Total:</span>
                          <span className="text-base font-black text-sugam-plum">
                            {formatMoney(ord.grandTotal, ord.currency || currency)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <Footer />
      <BottomNav />
    </div>
  );
}
