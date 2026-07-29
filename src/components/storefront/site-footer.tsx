'use client';

import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="bg-surface w-full pt-32 pb-16 font-body text-on-background">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-16 px-6 md:px-margin-desktop w-full max-w-container-max mx-auto border-b border-primary/5 pb-24">
        <div className="space-y-8">
          <Link className="font-display text-2xl uppercase tracking-[0.2em] text-primary" href="/">
            OLDHOBBY
          </Link>
          <p className="font-body text-[13px] text-secondary leading-relaxed font-light">
            Redefining the basics through high-material intentionality and quiet luxury. Based in India.
          </p>
          <div className="flex gap-6">
            <a className="text-primary/60 hover:text-accent transition-colors" href="#" aria-label="Website">
              <span className="material-symbols-outlined !text-lg">public</span>
            </a>
            <a className="text-primary/60 hover:text-accent transition-colors" href="#" aria-label="Instagram">
              <span className="material-symbols-outlined !text-lg">photo_camera</span>
            </a>
            <a className="text-primary/60 hover:text-accent transition-colors" href="#" aria-label="Email">
              <span className="material-symbols-outlined !text-lg">alternate_email</span>
            </a>
          </div>
        </div>

        <div>
          <h4 className="font-label text-[10px] uppercase tracking-[0.3em] text-primary mb-10 font-semibold">
            Shop
          </h4>
          <ul className="space-y-5">
            <li>
              <Link className="font-label text-[10px] uppercase tracking-[0.2em] text-secondary hover:text-accent transition-colors" href="/products">
                Collections
              </Link>
            </li>
            <li>
              <Link className="font-label text-[10px] uppercase tracking-[0.2em] text-secondary hover:text-accent transition-colors" href="/products">
                New Arrivals
              </Link>
            </li>
            <li>
              <Link className="font-label text-[10px] uppercase tracking-[0.2em] text-secondary hover:text-accent transition-colors" href="/products?category=heavyweight-crewneck">
                Sustainability
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-label text-[10px] uppercase tracking-[0.3em] text-primary mb-10 font-semibold">
            Support
          </h4>
          <ul className="space-y-5">
            <li>
              <Link className="font-label text-[10px] uppercase tracking-[0.2em] text-secondary hover:text-accent transition-colors" href="/account">
                Shipping
              </Link>
            </li>
            <li>
              <Link className="font-label text-[10px] uppercase tracking-[0.2em] text-secondary hover:text-accent transition-colors" href="/account">
                Returns
              </Link>
            </li>
            <li>
              <Link className="font-label text-[10px] uppercase tracking-[0.2em] text-secondary hover:text-accent transition-colors" href="/wishlist">
                Wishlist
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-label text-[10px] uppercase tracking-[0.3em] text-primary mb-10 font-semibold">
            Legal
          </h4>
          <ul className="space-y-5">
            <li>
              <Link className="font-label text-[10px] uppercase tracking-[0.2em] text-secondary hover:text-accent transition-colors" href="#">
                Privacy
              </Link>
            </li>
            <li>
              <Link className="font-label text-[10px] uppercase tracking-[0.2em] text-secondary hover:text-accent transition-colors" href="#">
                Terms
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="px-6 md:px-margin-desktop pt-12 max-w-container-max mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
        <p className="font-label text-[9px] uppercase tracking-[0.2em] text-primary/40">
          © {new Date().getFullYear()} OLDHOBBY. ALL RIGHTS RESERVED.
        </p>
        <div className="flex gap-8">
          <span className="font-label text-[9px] uppercase tracking-[0.2em] text-primary/40">INR (₹)</span>
          <span className="font-label text-[9px] uppercase tracking-[0.2em] text-primary/40">INDIA</span>
        </div>
      </div>
    </footer>
  );
}
