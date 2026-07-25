import { SiteHeader } from '@/components/storefront/site-header';
import { SiteFooter } from '@/components/storefront/site-footer';
import { CartDrawer } from '@/components/storefront/cart-drawer';
import { SVGatorLiveSyncNotificationBadge } from '@/components/ui/animated-svg';

export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#020617] text-white font-satoshi selection:bg-sky-500 selection:text-slate-950">
      <SiteHeader />
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </div>
      <CartDrawer />
      <SVGatorLiveSyncNotificationBadge />
      <SiteFooter />
    </div>
  );
}

