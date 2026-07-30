'use client';

import { useState } from 'react';
import { submitReview } from '@/app/admin/reviews/actions';
import { Star, ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ReviewItem {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  isVerified: boolean;
  createdAt: string;
}

export function PdpReviewSection({
  productId,
  reviews,
}: {
  productId: string;
  reviews: ReviewItem[];
}) {
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
      : '5.0';

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setError(null);

    const formData = new FormData(e.currentTarget);
    formData.set('rating', String(rating));
    formData.set('productId', productId);

    const res = await submitReview(formData);
    setLoading(false);

    if (!res.success) {
      setError(res.error || 'Failed to submit review.');
    } else {
      setMessage(res.message || 'Review submitted successfully!');
      setShowForm(false);
    }
  }

  return (
    <section className="space-y-12 pt-16 border-t border-primary/10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h2 className="font-display text-2xl md:text-3xl text-primary font-normal flex items-center gap-3">
            Customer Reviews ({reviews.length})
          </h2>
          <div className="flex items-center gap-2 mt-1">
            <div className="flex items-center text-amber-400">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`h-4 w-4 ${
                    star <= Math.round(Number(avgRating)) ? 'fill-amber-400 text-amber-400' : 'text-primary/10'
                  }`}
                />
              ))}
            </div>
            <span className="font-body text-xs text-[#5e5e5e] font-light">{avgRating} out of 5</span>
          </div>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="font-label text-[10px] uppercase tracking-widest border border-primary/20 hover:bg-primary hover:text-white transition-all rounded-[2px] px-6 py-3.5"
        >
          {showForm ? 'Cancel Review' : 'Write a Verified Review'}
        </button>
      </div>

      {message && (
        <div className="p-5 rounded-[24px] bg-[#264e3d]/5 border border-[#264e3d]/15 text-[#264e3d] text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 shrink-0" /> {message}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="p-8 rounded-[28px] bg-[#F7F3F2] border border-primary/5 space-y-6">
          <h3 className="font-display text-base text-primary font-normal">Write Your Review</h3>

          {error && (
            <div className="p-4 rounded-[2px] bg-rose-500/10 text-rose-600 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="h-4 w-4" /> {error}
            </div>
          )}

          <div>
            <label className="block font-label text-[10px] uppercase tracking-widest text-[#5e5e5e] font-bold mb-2">Star Rating</label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1 hover:scale-110 transition-transform duration-200"
                >
                  <Star
                    className={`h-6 w-6 transition-colors ${
                      star <= rating ? 'text-amber-400 fill-amber-400' : 'text-primary/10'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block font-label text-[10px] uppercase tracking-widest text-[#5e5e5e] font-bold mb-2">Your Name</label>
              <input
                name="authorName"
                type="text"
                required
                placeholder="e.g. Alex Morgan"
                className="w-full h-11 px-4 rounded-[2px] border border-primary/15 bg-white text-xs focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-label text-[10px] uppercase tracking-widest text-[#5e5e5e] font-bold mb-2">Your Email</label>
              <input
                name="authorEmail"
                type="email"
                required
                placeholder="alex@example.com"
                className="w-full h-11 px-4 rounded-[2px] border border-primary/15 bg-white text-xs focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-label text-[10px] uppercase tracking-widest text-[#5e5e5e] font-bold mb-2">Review Comments</label>
            <textarea
              name="comment"
              rows={4}
              required
              placeholder="Tell us about the fabric weight, drape, collar durability, and fit..."
              className="w-full p-4 rounded-[2px] border border-primary/15 bg-white text-xs focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-4 bg-primary text-white font-label text-[10px] uppercase tracking-[0.2em] hover:bg-[#264e3d] transition-all rounded-[2px]"
            >
              {loading ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        </form>
      )}

      {reviews.length === 0 ? (
        <p className="font-body text-xs text-secondary py-4 italic font-light">
          No customer reviews yet. Be the first to leave a review for this silhouette!
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reviews.map((r) => (
            <div key={r.id} className="p-8 rounded-[28px] bg-white border border-primary/5 shadow-[0_4px_30px_rgba(0,0,0,0.01)] space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-label text-[11px] uppercase tracking-wider text-primary font-bold flex items-center gap-1.5">
                  {r.authorName}
                  {r.isVerified && (
                    <span title="Verified Purchaser">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                    </span>
                  )}
                </span>
                <div className="flex items-center text-amber-400">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-3.5 w-3.5 ${
                        star <= r.rating ? 'fill-amber-400 text-amber-400' : 'text-primary/10'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="font-body text-sm text-secondary font-light leading-relaxed whitespace-pre-line">
                &quot;{r.comment}&quot;
              </p>
              <p className="font-body text-[10px] text-secondary/60">
                {new Date(r.createdAt).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
