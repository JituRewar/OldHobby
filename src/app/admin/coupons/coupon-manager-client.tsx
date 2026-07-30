'use client';

import { useState } from 'react';
import { createCoupon, toggleCouponStatus, deleteCoupon } from './actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tag, Plus, Trash2, CheckCircle2, XCircle, AlertCircle, Percent, IndianRupee, Truck } from 'lucide-react';

interface CouponItem {
  id: string;
  code: string;
  discountType: 'PERCENTAGE' | 'FLAT_AMOUNT' | 'FREE_SHIPPING';
  discountValue: number;
  minOrderValue: number | null;
  usageLimit: number | null;
  usedCount: number;
  isActive: boolean;
  expiresAt: string | null;
  createdAt: string;
}

export function CouponManagerClient({ coupons }: { coupons: CouponItem[] }) {
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const res = await createCoupon(formData);

    setLoading(false);
    if (!res.success) {
      setError(res.error || 'Failed to create coupon.');
    } else {
      setShowForm(false);
    }
  }

  async function handleToggle(id: string, currentStatus: boolean) {
    await toggleCouponStatus(id, !currentStatus);
  }

  async function handleDelete(id: string) {
    if (confirm('Are you sure you want to delete this coupon code?')) {
      await deleteCoupon(id);
    }
  }

  return (
    <div className="space-y-8 font-satoshi">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-3">
            <Tag className="h-7 w-7 text-primary" /> Coupon & Discount Management
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Create promotional discount codes and manage checkout incentives.
          </p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="mr-1.5 h-4 w-4" /> {showForm ? 'Cancel' : 'Create New Coupon'}
        </Button>
      </div>

      {showForm && (
        <Card className="shadow-md border-primary/20 bg-muted/20">
          <CardHeader>
            <CardTitle className="text-lg">Create Promotional Coupon Code</CardTitle>
            <CardDescription>Fill out discount parameters below.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="space-y-4">
              {error && (
                <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-xs font-bold flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" /> {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-foreground mb-1">Coupon Code</label>
                  <input
                    name="code"
                    type="text"
                    required
                    placeholder="e.g. HEAVYWEIGHT10"
                    className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm font-mono focus:ring-2 focus:ring-primary uppercase"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-foreground mb-1">Discount Type</label>
                  <select
                    name="discountType"
                    className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm focus:ring-2 focus:ring-primary"
                  >
                    <option value="FLAT_AMOUNT">Flat Rupee Amount (₹)</option>
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FREE_SHIPPING">Free Shipping</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-foreground mb-1">Discount Value</label>
                  <input
                    name="discountValue"
                    type="number"
                    step="0.01"
                    required
                    placeholder="e.g. 150.00"
                    className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-foreground mb-1">Minimum Order Value (₹)</label>
                  <input
                    name="minOrderValue"
                    type="number"
                    step="0.01"
                    placeholder="e.g. 50.00 (Optional)"
                    className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-foreground mb-1">Max Usage Limit</label>
                  <input
                    name="usageLimit"
                    type="number"
                    placeholder="e.g. 100 uses (Optional)"
                    className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-foreground mb-1">Expiration Date</label>
                  <input
                    name="expiresAt"
                    type="date"
                    className="w-full h-10 px-3 rounded-lg border border-border bg-background text-sm focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Saving...' : 'Save & Enable Coupon'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Active & Historical Coupon Codes ({coupons.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {coupons.length === 0 ? (
            <div className="text-center py-12 text-sm text-muted-foreground space-y-2">
              <Tag className="h-10 w-10 mx-auto text-muted-foreground/40" />
              <p className="font-bold text-foreground">No coupons created yet</p>
              <p className="text-xs">Click &quot;Create New Coupon&quot; to offer instant discounts at checkout.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-border bg-muted/40 text-muted-foreground font-extrabold">
                    <th className="py-3 px-4">CODE</th>
                    <th className="py-3 px-4">TYPE & VALUE</th>
                    <th className="py-3 px-4">MIN ORDER</th>
                    <th className="py-3 px-4">USAGE</th>
                    <th className="py-3 px-4">STATUS</th>
                    <th className="py-3 px-4 text-right">ACTIONS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {coupons.map((coupon) => (
                    <tr key={coupon.id} className="hover:bg-muted/20 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-black text-sm text-foreground">
                        {coupon.code}
                      </td>
                      <td className="py-3.5 px-4 font-semibold">
                        <div className="flex items-center gap-1.5">
                          {coupon.discountType === 'PERCENTAGE' && <Percent className="h-3.5 w-3.5 text-blue-600" />}
                          {coupon.discountType === 'FLAT_AMOUNT' && <IndianRupee className="h-3.5 w-3.5 text-emerald-600" />}
                          {coupon.discountType === 'FREE_SHIPPING' && <Truck className="h-3.5 w-3.5 text-amber-600" />}
                          <span>
                            {coupon.discountType === 'PERCENTAGE' && `${coupon.discountValue}% OFF`}
                            {coupon.discountType === 'FLAT_AMOUNT' && `₹${coupon.discountValue.toFixed(2)} OFF`}
                            {coupon.discountType === 'FREE_SHIPPING' && 'Free Shipping'}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-muted-foreground">
                        {coupon.minOrderValue ? `₹${coupon.minOrderValue.toFixed(2)}` : 'None'}
                      </td>
                      <td className="py-3.5 px-4 text-muted-foreground">
                        {coupon.usedCount} {coupon.usageLimit ? `/ ${coupon.usageLimit}` : 'uses'}
                      </td>
                      <td className="py-3.5 px-4">
                        {coupon.isActive ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-600">
                            <CheckCircle2 className="h-3 w-3" /> Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-bold text-muted-foreground">
                            <XCircle className="h-3 w-3" /> Paused
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleToggle(coupon.id, coupon.isActive)}
                          className="h-8 text-xs"
                        >
                          {coupon.isActive ? 'Pause' : 'Activate'}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(coupon.id)}
                          className="h-8 text-xs text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
