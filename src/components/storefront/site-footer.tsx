import Link from 'next/link';
import { IconsaxBag, IconsaxShieldCheck, IconsaxSparkles } from '@/components/ui/iconsax';
import { SVGatorAuthenticityBadge } from '@/components/ui/animated-svg';

export function SiteFooter() {
  return (
    <footer className="border-t border-[#1e293b] bg-[#020617] text-white mt-20 font-satoshi">
      {/* Value Proposition Badges */}
      <div className="border-b border-[#1e293b] py-10 bg-slate-900/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-center gap-4">
            <SVGatorAuthenticityBadge size={36} />
            <div>
              <h4 className="font-extrabold text-sm text-white">Guaranteed Authentic</h4>
              <p className="text-xs text-slate-400">Inspected vintage collectibles & original gear.</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-sky-500/10 border border-sky-500/30 text-sky-400">
              <IconsaxShieldCheck size={24} />
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-white">Verified Condition</h4>
              <p className="text-xs text-slate-400">Optical & mechanical shutter speed testing.</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
              <IconsaxBag size={24} />
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-white">Shock-Proof Delivery</h4>
              <p className="text-xs text-slate-400">Padded archival packaging worldwide.</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <IconsaxSparkles size={24} />
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-white">30-Day Inspection</h4>
              <p className="text-xs text-slate-400">Peace of mind guarantee on all functional gear.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid gap-8 grid-cols-1 md:grid-cols-4">
        <div className="space-y-4 md:col-span-1">
          <Link href="/" className="flex items-center gap-2.5 font-black text-xl tracking-tight text-white focus-visible:ring-2 focus-visible:ring-sky-400 rounded-lg p-1">
            <div className="h-8 w-8 rounded-full bg-sky-500/20 border border-sky-500/40 flex items-center justify-center text-sky-400">
              <IconsaxBag size={18} />
            </div>
            <span>Old<span className="text-sky-400">Hobby</span></span>
          </Link>
          <p className="text-xs text-slate-400 leading-relaxed">
            OldHobby is a token-driven e-commerce storefront dedicated to rare 35mm film cameras, retro gaming consoles, vinyl pressings, and antique instruments.
          </p>
        </div>

        <div>
          <h4 className="font-extrabold text-sm text-white mb-4 uppercase tracking-wider text-[11px] text-sky-400">Explore Categories</h4>
          <ul className="space-y-2.5 text-xs font-semibold text-slate-400">
            <li><Link href="/products?category=vintage-cameras" className="hover:text-white transition-colors focus-visible:ring-2 focus-visible:ring-sky-400 rounded px-1">Vintage Cameras</Link></li>
            <li><Link href="/products?category=retro-gaming" className="hover:text-white transition-colors focus-visible:ring-2 focus-visible:ring-sky-400 rounded px-1">Retro Gaming Consoles</Link></li>
            <li><Link href="/products?category=vinyl-records" className="hover:text-white transition-colors focus-visible:ring-2 focus-visible:ring-sky-400 rounded px-1">Vinyl Records & Decks</Link></li>
            <li><Link href="/products?category=antique-instruments" className="hover:text-white transition-colors focus-visible:ring-2 focus-visible:ring-sky-400 rounded px-1">Antique Instruments</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-extrabold text-sm text-white mb-4 uppercase tracking-wider text-[11px] text-sky-400">Platform Navigation</h4>
          <ul className="space-y-2.5 text-xs font-semibold text-slate-400">
            <li><Link href="/products" className="hover:text-white transition-colors focus-visible:ring-2 focus-visible:ring-sky-400 rounded px-1">Browse Full Catalog</Link></li>
            <li><Link href="/cart" className="hover:text-white transition-colors focus-visible:ring-2 focus-visible:ring-sky-400 rounded px-1">Shopping Cart</Link></li>
            <li><Link href="/admin" className="hover:text-white transition-colors focus-visible:ring-2 focus-visible:ring-sky-400 rounded px-1">Admin Control Panel</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-extrabold text-sm text-white mb-4 uppercase tracking-wider text-[11px] text-sky-400">Curated Newsletter</h4>
          <p className="text-xs text-slate-400 mb-3">
            Subscribe for notifications on rare vintage inventory arrivals.
          </p>
          <form onSubmit={(e) => e.preventDefault()} className="flex gap-2">
            <input
              type="email"
              placeholder="Enter your email address..."
              aria-label="Newsletter email address"
              className="w-full rounded-full border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs text-white placeholder-slate-500 focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none"
            />
            <button
              type="submit"
              className="rounded-full bg-sky-500 px-4 py-2 text-xs font-black text-slate-950 hover:bg-sky-400 transition-colors focus-visible:ring-2 focus-visible:ring-sky-400 shrink-0"
            >
              Join
            </button>
          </form>
        </div>
      </div>

      <div className="border-t border-[#1e293b] py-6 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} OldHobby E-Commerce Platform. All rights reserved. Tokenized design with Satoshi & anime.js animations.
      </div>
    </footer>
  );
}

