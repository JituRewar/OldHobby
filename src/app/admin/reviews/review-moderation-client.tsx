'use client';

import Link from 'next/link';
import { approveReview, rejectReview, deleteReview } from './actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Star, CheckCircle2, XCircle, Trash2, ShieldCheck, Clock } from 'lucide-react';

interface ReviewItem {
  id: string;
  productId: string;
  productTitle: string;
  productSlug: string;
  authorName: string;
  authorEmail: string;
  rating: number;
  comment: string;
  isVerified: boolean;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
}

export function ReviewModerationClient({ reviews }: { reviews: ReviewItem[] }) {
  async function handleApprove(id: string) {
    await approveReview(id);
  }

  async function handleReject(id: string) {
    await rejectReview(id);
  }

  async function handleDelete(id: string) {
    if (confirm('Are you sure you want to delete this customer review?')) {
      await deleteReview(id);
    }
  }

  const pendingCount = reviews.filter((r) => r.status === 'PENDING').length;

  return (
    <div className="space-y-8 font-satoshi">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
            <Star className="h-7 w-7 text-amber-500 fill-amber-500" /> Customer Review Moderation
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Approve or reject customer reviews before they appear publicly on storefront product detail pages.
          </p>
        </div>
        {pendingCount > 0 && (
          <span className="inline-flex items-center gap-2 rounded-full bg-amber-500/10 px-4 py-2 text-xs font-black text-amber-600 border border-amber-500/30">
            <Clock className="h-4 w-4" /> {pendingCount} Pending Approvals
          </span>
        )}
      </div>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">All Product Reviews ({reviews.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {reviews.length === 0 ? (
            <div className="text-center py-12 text-sm text-muted-foreground space-y-2">
              <Star className="h-10 w-10 mx-auto text-muted-foreground/40" />
              <p className="font-bold text-foreground">No customer reviews submitted yet</p>
              <p className="text-xs">When buyers review items on product detail pages, their reviews will show up here for approval.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <div
                  key={review.id}
                  className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-3">
                    <div>
                      <Link
                        href={`/products/${review.productSlug}`}
                        target="_blank"
                        className="font-extrabold text-foreground hover:text-primary transition-colors text-sm"
                      >
                        {review.productTitle} ↗
                      </Link>
                      <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                        <span className="font-bold text-foreground">{review.authorName}</span>
                        <span>({review.authorEmail})</span>
                        {review.isVerified && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                            <ShieldCheck className="h-3 w-3" /> Verified Buyer
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {/* Star Rating Display */}
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-4 w-4 ${
                              star <= review.rating ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground/30'
                            }`}
                          />
                        ))}
                      </div>

                      {/* Status Badge */}
                      {review.status === 'APPROVED' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-bold text-emerald-600">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Approved
                        </span>
                      )}
                      {review.status === 'PENDING' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs font-bold text-amber-600">
                          <Clock className="h-3.5 w-3.5" /> Pending Review
                        </span>
                      )}
                      {review.status === 'REJECTED' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-destructive/10 px-2.5 py-0.5 text-xs font-bold text-destructive">
                          <XCircle className="h-3.5 w-3.5" /> Rejected
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-sm text-foreground leading-relaxed whitespace-pre-line">
                    &quot;{review.comment}&quot;
                  </p>

                  <div className="flex items-center justify-between pt-2 text-xs text-muted-foreground">
                    <span>Submitted on {new Date(review.createdAt).toLocaleDateString()}</span>
                    <div className="flex items-center gap-2">
                      {review.status !== 'APPROVED' && (
                        <Button
                          size="sm"
                          onClick={() => handleApprove(review.id)}
                          className="h-8 bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                        >
                          Approve
                        </Button>
                      )}
                      {review.status !== 'REJECTED' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleReject(review.id)}
                          className="h-8 text-xs border-amber-500/30 text-amber-600 hover:bg-amber-500/10"
                        >
                          Reject
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(review.id)}
                        className="h-8 text-xs text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
