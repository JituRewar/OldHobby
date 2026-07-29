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
    <section className="space-y-8 pt-10 border-t border-border font-satoshi">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-foreground flex items-center gap-3">
            Customer Reviews ({reviews.length})
          </h2>
          <div className="flex items-center gap-2 mt-1">
            <div className="flex items-center text-amber-400">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`h-4 w-4 ${
                    star <= Math.round(Number(avgRating)) ? 'fill-amber-400' : 'text-muted-foreground/30'
                  }`}
                />
              ))}
            </div>
            <span className="text-sm font-bold text-foreground">{avgRating} out of 5</span>
          </div>
        </div>

        <Button onClick={() => setShowForm(!showForm)} variant="outline" className="font-extrabold rounded-full">
          {showForm ? 'Cancel Review' : 'Write a Verified Review'}
        </Button>
      </div>

      {message && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 shrink-0" /> {message}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="p-6 rounded-2xl bg-muted/30 border border-border space-y-4">
          <h3 className="font-extrabold text-sm text-foreground">Write Your Review</h3>

          {error && (
            <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-xs font-bold flex items-center gap-2">
              <AlertCircle className="h-4 w-4" /> {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-muted-foreground mb-1">Star Rating</label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1 hover:scale-110 transition-transform"
                >
                  <Star
                    className={`h-6 w-6 ${
                      star <= rating ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground/30'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-muted-foreground mb-1">Your Name</label>
              <input
                name="authorName"
                type="text"
                required
                placeholder="e.g. Alex Morgan"
                className="w-full h-10 px-3 rounded-lg border border-border bg-background text-xs focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-muted-foreground mb-1">Your Email</label>
              <input
                name="authorEmail"
                type="email"
                required
                placeholder="alex@example.com"
                className="w-full h-10 px-3 rounded-lg border border-border bg-background text-xs focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-muted-foreground mb-1">Review Comments</label>
            <textarea
              name="comment"
              rows={4}
              required
              placeholder="Tell us about the fabric weight, drape, collar durability, and fit..."
              className="w-full p-3 rounded-lg border border-border bg-background text-xs focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={loading} className="rounded-full px-6">
              {loading ? 'Submitting...' : 'Submit Review'}
            </Button>
          </div>
        </form>
      )}

      {reviews.length === 0 ? (
        <p className="text-xs text-muted-foreground py-4 italic">
          No customer reviews yet. Be the first to leave a review for this silhouette!
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reviews.map((r) => (
            <div key={r.id} className="p-5 rounded-2xl bg-card border border-border shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-foreground text-sm flex items-center gap-1.5">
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
                        star <= r.rating ? 'fill-amber-400' : 'text-muted-foreground/30'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-line">
                "{r.comment}"
              </p>
              <p className="text-[10px] text-muted-foreground/70 pt-1">
                {new Date(r.createdAt).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
