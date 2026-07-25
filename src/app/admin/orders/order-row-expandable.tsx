'use client';

import { useState } from 'react';
import Image from 'next/image';
import { updateOrderStatus, updatePaymentStatus } from './actions';
import { formatPrice } from '@/lib/utils';
import { ChevronDown, ChevronUp, MapPin, Mail, Calendar, Package } from 'lucide-react';
import { ShippingStatus, PaymentStatus } from '@/types';

interface OrderItemData {
  id: string;
  quantity: number;
  priceAtPurchase: number;
  product: {
    title: string;
    sku: string;
    images: { url: string }[];
  };
}

interface OrderData {
  id: string;
  guestName?: string | null;
  guestEmail?: string | null;
  shippingAddress: string;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  shippingStatus: ShippingStatus;
  createdAt: Date;
  items: OrderItemData[];
}

export default function OrderRowExpandable({ order }: { order: OrderData }) {
  const [expanded, setExpanded] = useState(false);
  const [shippingStatus, setShippingStatus] = useState<ShippingStatus>(order.shippingStatus);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(order.paymentStatus);
  const [loading, setLoading] = useState(false);

  const handleShippingChange = async (newStatus: ShippingStatus) => {
    setLoading(true);
    setShippingStatus(newStatus);
    await updateOrderStatus(order.id, newStatus);
    setLoading(false);
  };

  const handlePaymentChange = async (newStatus: PaymentStatus) => {
    setLoading(true);
    setPaymentStatus(newStatus);
    await updatePaymentStatus(order.id, newStatus);
    setLoading(false);
  };

  return (
    <>
      <tr className="hover:bg-muted/30 transition-colors border-b border-border">
        {/* Order ID */}
        <td className="px-4 py-3 font-mono text-xs font-bold text-foreground">
          #{order.id.slice(-6)}
        </td>

        {/* Customer Info */}
        <td className="px-4 py-3">
          <div className="font-medium text-foreground text-sm">
            {order.guestName || 'Guest Customer'}
          </div>
          <div className="text-xs text-muted-foreground flex items-center gap-1">
            <Mail className="h-3 w-3" /> {order.guestEmail || 'N/A'}
          </div>
        </td>

        {/* Total Amount */}
        <td className="px-4 py-3 font-semibold text-foreground">
          {formatPrice(order.totalAmount)}
        </td>

        {/* Payment Status Dropdown */}
        <td className="px-4 py-3">
          <select
            value={paymentStatus}
            disabled={loading}
            onChange={(e) => handlePaymentChange(e.target.value as PaymentStatus)}
            className={`rounded-full px-2.5 py-1 text-xs font-semibold border border-transparent focus-visible:outline-none cursor-pointer ${
              paymentStatus === 'PAID'
                ? 'bg-emerald-500/10 text-emerald-600'
                : paymentStatus === 'PENDING'
                ? 'bg-amber-500/10 text-amber-600'
                : paymentStatus === 'REFUNDED'
                ? 'bg-purple-500/10 text-purple-600'
                : 'bg-destructive/10 text-destructive'
            }`}
          >
            <option value="PENDING">Payment: PENDING</option>
            <option value="PAID">Payment: PAID</option>
            <option value="FAILED">Payment: FAILED</option>
            <option value="REFUNDED">Payment: REFUNDED</option>
          </select>
        </td>

        {/* Shipping Status Dropdown */}
        <td className="px-4 py-3">
          <select
            value={shippingStatus}
            disabled={loading}
            onChange={(e) => handleShippingChange(e.target.value as ShippingStatus)}
            className={`rounded-full px-2.5 py-1 text-xs font-semibold border border-transparent focus-visible:outline-none cursor-pointer ${
              shippingStatus === 'DELIVERED'
                ? 'bg-emerald-500/10 text-emerald-600'
                : shippingStatus === 'SHIPPED'
                ? 'bg-blue-500/10 text-blue-600'
                : shippingStatus === 'PROCESSING'
                ? 'bg-amber-500/10 text-amber-600'
                : shippingStatus === 'CANCELLED'
                ? 'bg-destructive/10 text-destructive'
                : 'bg-muted text-muted-foreground'
            }`}
          >
            <option value="PENDING">Shipping: PENDING</option>
            <option value="PROCESSING">Shipping: PROCESSING</option>
            <option value="SHIPPED">Shipping: SHIPPED</option>
            <option value="DELIVERED">Shipping: DELIVERED</option>
            <option value="CANCELLED">Shipping: CANCELLED</option>
          </select>
        </td>

        {/* Expand Toggle */}
        <td className="px-4 py-3 text-right">
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            title="View Order Details"
          >
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </td>
      </tr>

      {/* Expanded Line Items & Address Detail */}
      {expanded && (
        <tr className="bg-muted/20 border-b border-border">
          <td colSpan={6} className="p-4 sm:p-6 space-y-4">
            <div className="grid gap-6 md:grid-cols-2">
              {/* Shipping Address */}
              <div className="rounded-lg bg-card p-4 border border-border space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  <MapPin className="h-4 w-4 text-primary" /> Customer Shipping Address
                </div>
                <p className="text-sm font-medium text-foreground whitespace-pre-line">
                  {order.shippingAddress}
                </p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2 border-t border-border">
                  <Calendar className="h-3.5 w-3.5" /> Order Placed: {new Date(order.createdAt).toLocaleString()}
                </div>
              </div>

              {/* Purchased Line Items Snapshot */}
              <div className="rounded-lg bg-card p-4 border border-border space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  <Package className="h-4 w-4 text-primary" /> Purchased Items ({order.items.length})
                </div>

                <div className="space-y-2">
                  {order.items.map((item) => {
                    const imgUrl = item.product.images[0]?.url || 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?q=80&w=200&auto=format&fit=crop';
                    return (
                      <div key={item.id} className="flex items-center justify-between text-xs p-2 rounded bg-muted/30">
                        <div className="flex items-center gap-3">
                          <div className="relative h-8 w-8 rounded overflow-hidden bg-muted border border-border shrink-0">
                            <Image src={imgUrl} alt={item.product.title} fill className="object-cover" sizes="32px" />
                          </div>
                          <div>
                            <p className="font-semibold text-foreground">{item.product.title}</p>
                            <p className="text-muted-foreground font-mono">SKU: {item.product.sku}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-foreground">{item.quantity} x {formatPrice(item.priceAtPurchase)}</p>
                          <p className="font-bold text-foreground">{formatPrice(item.quantity * item.priceAtPurchase)}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
