import Link from 'next/link';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { LayoutDashboard, Package, ShoppingCart, Store, LogOut, Shield, Tag, Star } from 'lucide-react';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  return (
    <div className="flex min-h-screen bg-muted/20">
      {/* Sidebar Navigation */}
      <aside className="w-64 border-r border-border bg-card flex flex-col justify-between hidden md:flex shrink-0">
        <div>
          {/* Brand Header */}
          <div className="h-16 flex items-center px-6 border-b border-border gap-2 font-bold text-lg text-primary">
            <Shield className="h-5 w-5 text-primary" />
            <span>OldHobby Admin</span>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1 text-sm font-medium">
            <Link
              href="/admin"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
            >
              <LayoutDashboard className="h-4 w-4 text-muted-foreground" />
              Overview
            </Link>
            <Link
              href="/admin/products"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
            >
              <Package className="h-4 w-4 text-muted-foreground" />
              Products & Inventory
            </Link>
            <Link
              href="/admin/categories"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
            >
              <Tag className="h-4 w-4 text-muted-foreground" />
              Category Manager
            </Link>
            <Link
              href="/admin/orders"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
            >
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
              Orders Hub
            </Link>
            <Link
              href="/admin/coupons"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
            >
              <Tag className="h-4 w-4 text-muted-foreground" />
              Coupons & Discounts
            </Link>
            <Link
              href="/admin/reviews"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
            >
              <Star className="h-4 w-4 text-muted-foreground" />
              Review Moderation
            </Link>
            <Link
              href="/"
              target="_blank"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground transition-colors pt-4 border-t border-border mt-4"
            >
              <Store className="h-4 w-4" />
              Live Storefront ↗
            </Link>
          </nav>
        </div>

        {/* User Footer */}
        <div className="p-4 border-t border-border bg-muted/30 flex items-center justify-between text-xs">
          <div className="truncate pr-2">
            <p className="font-semibold text-foreground truncate">{session?.user?.email}</p>
            <p className="text-muted-foreground">Whitelisted Admin</p>
          </div>
          <Link
            href="/api/auth/signout"
            title="Sign out"
            className="p-1.5 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
          >
            <LogOut className="h-4 w-4" />
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Navbar Header */}
        <header className="h-16 border-b border-border bg-card flex items-center justify-between px-4 md:hidden">
          <div className="flex items-center gap-2 font-bold text-primary">
            <Shield className="h-5 w-5" />
            <span>OldHobby Admin</span>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <Link href="/admin/products" className="font-medium text-foreground">Products</Link>
            <Link href="/admin/orders" className="font-medium text-foreground">Orders</Link>
          </div>
        </header>

        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
