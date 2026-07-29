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
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#1B1B1B] font-body selection:bg-[#3E6653] selection:text-white">
      <SiteHeader />
      <main className="flex-1 w-full">
        {children}
      </main>
      <CartDrawer />
      <SVGatorLiveSyncNotificationBadge />
      <SiteFooter />
    </div>
  );
}


