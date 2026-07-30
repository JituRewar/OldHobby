'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { signOut } from 'next-auth/react';
import { formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  User,
  Package,
  ShoppingBag,
  Truck,
  LogOut,
  ChevronDown,
  ChevronUp,
  MapPin,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';

interface OrderItem {
  id: string;
  quantity: number;
  priceAtPurchase: any;
  product: {
    title: string;
    slug: string;
    images: { url: string }[];
  };
}

interface Order {
  id: string;
  createdAt: string | Date;
  shippingAddress: string;
  totalAmount: any;
  shippingStatus: string;
  paymentStatus: string;
  items: OrderItem[];
}

interface AccountClientProps {
  userEmail: string;
  initialOrders: Order[];
}

export function AccountClient({ userEmail, initialOrders }: AccountClientProps) {
  const [mounted, setMounted] = useState(false);
  const [expandedOrders, setExpandedOrders] = useState<Record<string, boolean>>({});

  useEffect(() => {
    // Staggered load animation
    const timer = setTimeout(() => {
      setMounted(true);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const toggleOrderDetails = (orderId: string) => {
    setExpandedOrders((prev) => ({
      ...prev,
      [orderId]: !prev[orderId],
    }));
  };

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/' });
  };

  // Helper to color-code shipping status badges
  const getStatusBadge = (status: string) => {
    switch (status.toUpperCase()) {
      case 'DELIVERED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#264e3d]/10 text-[#264e3d] border border-[#264e3d]/20">
            <CheckCircle2 className="h-3 w-3" /> Delivered
          </span>
        );
      case 'SHIPPED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-700 border border-blue-500/20">
            <Truck className="h-3 w-3" /> Shipped
          </span>
        );
      case 'PROCESSING':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-700 border border-amber-500/20">
            <Clock className="h-3 w-3" /> Processing
          </span>
        );
      case 'PENDING':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-gray-500/10 text-gray-700 border border-gray-500/20">
            <Clock className="h-3 w-3" /> Pending
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-500/10 text-red-700 border border-red-500/20">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1B1B1B] selection:bg-[#3E6653] selection:text-white pt-32 pb-40 px-6 md:px-margin-desktop font-body">
      <div className="max-w-4xl mx-auto space-y-12">
        
        {/* Profile Card & Header */}
        <div 
          className={`bg-white border border-[#264e3d]/10 rounded-[32px] p-8 md:p-10 shadow-sm transition-all duration-700 ease-out ${
            mounted ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-95'
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 bg-[#264e3d]/5 text-[#264e3d] px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider border border-[#264e3d]/10">
                <ShieldCheck className="h-3.5 w-3.5" /> Secure Member Area
              </div>
              <h1 className="font-display text-4xl md:text-5xl tracking-tight leading-none font-normal text-primary">
                My Profile
              </h1>
              <p className="font-body text-sm text-secondary font-light">
                Logged in as <span className="font-medium text-[#1B1B1B]">{userEmail}</span>
              </p>
            </div>

            <div className="flex flex-wrap gap-4 items-center">
              <Button asChild variant="outline" className="rounded-full border-primary/20 text-secondary hover:text-primary hover:bg-primary/5 px-6 py-5 text-xs uppercase tracking-widest font-bold">
                <Link href="/products" className="flex items-center gap-2">
                  <ShoppingBag className="h-3.5 w-3.5" /> Browse Apparel
                </Link>
              </Button>
              
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 bg-rose-600/5 hover:bg-rose-600 text-rose-600 hover:text-white border border-rose-600/20 px-6 py-3 rounded-full text-xs uppercase tracking-widest font-bold transition-all duration-300"
              >
                <LogOut className="h-3.5 w-3.5" /> Log Out
              </button>
            </div>
          </div>
        </div>

        {/* Orders Dashboard Section */}
        <div 
          className={`space-y-6 transition-all duration-1000 delay-100 ease-out ${
            mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          <div className="flex items-center justify-between border-b border-primary/10 pb-4">
            <h2 className="font-display text-2xl tracking-wide flex items-center gap-3">
              <Package className="h-6 w-6 text-[#264e3d]" /> 
              <span>Order History ({initialOrders.length})</span>
            </h2>
            <span className="text-xs uppercase tracking-widest font-semibold text-secondary">
              Updated Live
            </span>
          </div>

          {initialOrders.length === 0 ? (
            <div className="text-center py-20 px-6 bg-white border border-[#264e3d]/10 rounded-[32px] shadow-sm space-y-6">
              <div className="mx-auto h-20 w-20 rounded-full bg-[#FAF9F6] border border-[#264e3d]/5 flex items-center justify-center text-[#264e3d]/40">
                <Package className="h-10 w-10" />
              </div>
              <div className="space-y-2">
                <h3 className="font-headline text-2xl text-primary font-normal">No orders placed yet</h3>
                <p className="text-xs text-secondary max-w-sm mx-auto leading-relaxed font-light">
                  Once you place an order, your order receipt, tracking updates, and delivery status will appear here.
                </p>
              </div>
              <Button asChild className="rounded-full bg-primary hover:bg-[#264e3d] text-white px-8 py-5 text-xs uppercase tracking-widest font-bold shadow-lg shadow-[#264e3d]/10">
                <Link href="/products">Shop Heavyweight Collection</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {initialOrders.map((order, index) => {
                const isExpanded = !!expandedOrders[order.id];
                const formattedDate = new Date(order.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                });

                return (
                  <div
                    key={order.id}
                    className={`bg-white border border-[#264e3d]/10 rounded-[24px] overflow-hidden shadow-sm hover:shadow-md transition-all duration-500 ease-out`}
                    style={{ transitionDelay: `${index * 50}ms` }}
                  >
                    {/* Header Row */}
                    <div 
                      onClick={() => toggleOrderDetails(order.id)}
                      className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer select-none hover:bg-primary/5 transition-colors"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-3">
                          <span className="font-label text-xs uppercase tracking-wider text-[#264e3d] font-bold">
                            Order #{order.id.slice(-8).toUpperCase()}
                          </span>
                          <span className="text-secondary/60 text-xs">|</span>
                          <span className="flex items-center gap-1 text-xs text-secondary font-light">
                            <Calendar className="h-3 w-3" /> {formattedDate}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-secondary font-light">
                          <MapPin className="h-3.5 w-3.5 text-[#264e3d]/50" />
                          <span className="line-clamp-1">Ship to: {order.shippingAddress}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between md:justify-end gap-6">
                        <div className="flex items-center gap-4">
                          {getStatusBadge(order.shippingStatus)}
                          <span className="font-display text-lg font-semibold text-primary">
                            {formatPrice(Number(order.totalAmount))}
                          </span>
                        </div>
                        <div className="text-secondary/60">
                          {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                        </div>
                      </div>
                    </div>

                    {/* Expandable Order Detail Area */}
                    <div
                      className={`border-t border-[#264e3d]/5 bg-gradient-to-b from-white to-[#FAF9F6]/30 overflow-hidden transition-all duration-500 ease-in-out ${
                        isExpanded ? 'max-h-[1000px] opacity-100 p-6' : 'max-h-0 opacity-0 p-0 pointer-events-none'
                      }`}
                    >
                      <h4 className="font-label text-[10px] uppercase tracking-widest text-secondary/60 mb-4 font-bold">
                        Items Purchased
                      </h4>
                      <div className="space-y-4">
                        {order.items.map((item) => {
                          const productImg = item.product.images?.[0]?.url || 'https://lh3.googleusercontent.com/aida-public/AB6AXuAcCwEY6QtBVx3BXys2cdgq2RlMXUFR1KVBGQTDnR13tHtt4PtUgFnA23bdaptNMWtxPHN7dRyH_1lIZqwrLf_YdZoQaCB4A9I1dM54ZAwDVpzIlLH6Bz0YOGf0FSdqJa0MWp0eUCPw47MPPOfEzm6KHVy2yBiz8fiu8n-P86bC8429vDRuzoYXzrYk7UsqQMVXcDYQvjCk6-MtxJ67ahReMTGDNJ-FXb5dzh0y7CVENPlemgf18lLz_XPuX7qyYmfDd_pjwP8EexE';
                          return (
                            <div key={item.id} className="flex items-center justify-between gap-4 py-3 border-b border-primary/5 last:border-0 last:pb-0">
                              <div className="flex items-center gap-4">
                                <div className="h-14 w-12 rounded-lg bg-[#f1edec] overflow-hidden border border-primary/5 flex-shrink-0 relative">
                                  <img 
                                    src={productImg} 
                                    alt={item.product.title} 
                                    className="object-cover w-full h-full"
                                  />
                                </div>
                                <div>
                                  <Link 
                                    href={`/products/${item.product.slug}`}
                                    className="font-headline font-medium text-sm text-primary hover:text-[#264e3d] flex items-center gap-1.5 transition-colors"
                                  >
                                    {item.product.title}
                                    <ExternalLink className="h-3 w-3 opacity-30" />
                                  </Link>
                                  <p className="text-xs text-secondary/60 font-light mt-0.5">
                                    Quantity: {item.quantity}
                                  </p>
                                </div>
                              </div>
                              <span className="text-sm font-semibold text-primary">
                                {formatPrice(Number(item.priceAtPurchase) * item.quantity)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        
      </div>
    </div>
  );
}
