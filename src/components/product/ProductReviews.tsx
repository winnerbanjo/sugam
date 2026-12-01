'use client';

import React, { useState, useEffect } from 'react';
import { Review } from '@/types/nile';
import { nile } from '@/lib/nile/client';
import { Star, CheckCircle, MessageSquare, Plus, AlertCircle, Check } from 'lucide-react';

interface ProductReviewsProps {
  productId: string;
  productName: string;
}

export function ProductReviews({ productId, productName }: ProductReviewsProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [orderId, setOrderId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    let mounted = true;
    nile.listProductReviews(productId).then((res) => {
      if (mounted) {
        setReviews(res.reviews || []);
        setIsLoading(false);
      }
    }).catch((err: unknown) => {
      if (mounted) {
        setLoadError(err instanceof Error ? err.message : 'Could not load reviews from Nile.');
        setIsLoading(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, [productId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim() || !name.trim() || !email.trim()) {
      setStatusMsg({ type: 'error', text: 'Please fill in all required fields.' });
      return;
    }

    setIsSubmitting(true);
    setStatusMsg(null);

    try {
      const created = await nile.createReview({
        productId,
        reviewerName: name.trim(),
        reviewerEmail: email.trim(),
        rating,
        comment: comment.trim(),
        orderId: orderId.trim() || undefined,
        isVerifiedPurchase: Boolean(orderId.trim()),
      });

      setReviews((prev) => [created, ...prev]);
      setStatusMsg({ type: 'success', text: 'Thank you! Your review has been submitted.' });
      setTimeout(() => {
        setModalOpen(false);
        setComment('');
        setOrderId('');
        setStatusMsg(null);
      }, 1500);
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message || 'Failed to submit review. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const averageRating = reviews.length > 0
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <div className="bg-white rounded-2xl border border-sugam-border/70 p-6 sm:p-8 mt-8">
      {/* Reviews Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-sugam-divider">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-sugam-plum flex items-center gap-2">
            <span>Customer Reviews</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-sugam-bg text-sugam-muted">
              {reviews.length}
            </span>
          </h2>
          {averageRating && (
            <div className="flex items-center gap-2 mt-1">
              <div className="flex items-center text-amber-500">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`w-4 h-4 ${
                      s <= Math.round(Number(averageRating))
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-stone-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-black text-sugam-text">{averageRating} out of 5</span>
              <span className="text-xs text-sugam-muted">({reviews.length} verified ratings)</span>
            </div>
          )}
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sugam-bg hover:bg-sugam-plum hover:text-white text-sugam-plum text-xs font-bold transition-colors border border-sugam-border self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Write a Review</span>
        </button>
      </div>

      {/* Review List or Honest Empty State */}
      <div className="mt-6">
        {isLoading ? (
          <div className="py-8 text-center text-xs text-sugam-muted">Loading reviews…</div>
        ) : loadError ? (
          <div role="alert" className="text-center py-8 text-sm text-amber-800">Could not load live reviews: {loadError}</div>
        ) : reviews.length === 0 ? (
          <div className="text-center py-10 px-4">
            <div className="w-12 h-12 rounded-full bg-sugam-bg text-sugam-muted flex items-center justify-center mx-auto mb-3">
              <MessageSquare className="w-6 h-6 opacity-60" />
            </div>
            <h3 className="font-bold text-sm text-sugam-text mb-1">No reviews yet for this product</h3>
            <p className="text-xs text-sugam-muted max-w-sm mx-auto mb-4">
              Be the first verified shopper to share feedback and help other customers in the department store.
            </p>
            <button
              onClick={() => setModalOpen(true)}
              className="text-xs font-bold text-black hover:underline"
            >
              Share your purchase experience
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {reviews.map((rev) => (
              <div key={rev.id} className="border-b border-sugam-divider pb-6 last:border-b-0 last:pb-0">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-sugam-text">{rev.reviewerName}</span>
                    {rev.isVerifiedPurchase && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        <CheckCircle className="w-3 h-3" />
                        Verified Purchase
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-sugam-muted">
                    {new Date(rev.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                </div>

                <div className="flex items-center text-amber-500 mb-2">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-3.5 h-3.5 ${
                        s <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-stone-300'
                      }`}
                    />
                  ))}
                </div>

                <p className="text-xs sm:text-sm text-sugam-text leading-relaxed">
                  {rev.comment}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Review Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 relative border border-sugam-border shadow-xl">
            <h3 className="text-base font-bold text-sugam-plum mb-1">
              Review: {productName}
            </h3>
            <p className="text-xs text-sugam-muted mb-4">
              Your feedback is verified by Nile and published to the department store catalog.
            </p>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* Star Rating Selector */}
              <div>
                <label className="block text-xs font-bold text-sugam-text mb-1">Rating</label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setRating(s)}
                      className="p-1 hover:scale-110 transition-transform"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          s <= rating ? 'fill-amber-400 text-amber-400' : 'text-stone-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-sugam-text ml-2">{rating} / 5</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-sugam-text mb-1">Your Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ada Okafor"
                  className="w-full text-xs p-2.5 rounded-xl border border-sugam-border bg-sugam-bg focus:bg-white focus:border-sugam-plum outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-sugam-text mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ada@example.com"
                  className="w-full text-xs p-2.5 rounded-xl border border-sugam-border bg-sugam-bg focus:bg-white focus:border-sugam-plum outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-sugam-text mb-1">
                  Order ID (Optional - for verified badge)
                </label>
                <input
                  type="text"
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                  placeholder="e.g. 2561"
                  className="w-full text-xs p-2.5 rounded-xl border border-sugam-border bg-sugam-bg focus:bg-white focus:border-sugam-plum outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-sugam-text mb-1">Your Review *</label>
                <textarea
                  required
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="What did you like about the quality, sizing or delivery?"
                  className="w-full text-xs p-2.5 rounded-xl border border-sugam-border bg-sugam-bg focus:bg-white focus:border-sugam-plum outline-none resize-none"
                />
              </div>

              {statusMsg && (
                <div
                  className={`p-2.5 rounded-xl text-xs flex items-center gap-2 ${
                    statusMsg.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800'
                      : 'bg-red-50 text-red-800'
                  }`}
                >
                  {statusMsg.type === 'success' ? (
                    <Check className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  )}
                  <span>{statusMsg.text}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-sugam-muted hover:bg-sugam-bg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-sugam-plum hover:bg-sugam-plum-dark text-white text-xs font-bold transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? 'Posting…' : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
