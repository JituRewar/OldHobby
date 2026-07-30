'use client';

import Link from 'next/link';
import { Instagram, Twitter, Youtube } from 'lucide-react';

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
            <a
              className="text-primary/60 hover:text-accent transition-colors"
              href="https://www.instagram.com/jitu_rewar?igsh=YXRtZXJtdmZkZXFr&utm_source=qr"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
            >
              <Instagram className="h-4.5 w-4.5" />
            </a>
            <a
              className="text-primary/60 hover:text-accent transition-colors"
              href="https://x.com/Harsh_Popat05"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Twitter"
            >
              <Twitter className="h-4.5 w-4.5" />
            </a>
            <a
              className="text-primary/60 hover:text-accent transition-colors"
              href="https://www.youtube.com/@Jitu_Rewar"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
            >
              <Youtube className="h-4.5 w-4.5" />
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
          <ul className="space-y-4 font-body text-xs font-light text-secondary">
            <li className="group flex items-center gap-2">
              <span className="material-symbols-outlined text-sm opacity-60 group-hover:opacity-100 group-hover:text-primary transition-all duration-300">
                mail
              </span>
              <a
                href="mailto:jiturewar9@gmail.com"
                className="hover:text-primary transition-colors duration-300 relative after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-0 after:bg-primary after:transition-all group-hover:after:w-full"
              >
                jiturewar9@gmail.com
              </a>
            </li>
            <li className="group flex items-center gap-2">
              <span className="material-symbols-outlined text-sm opacity-60 group-hover:opacity-100 group-hover:text-primary transition-all duration-300">
                mail
              </span>
              <a
                href="mailto:musichk61@gmail.com"
                className="hover:text-primary transition-colors duration-300 relative after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-0 after:bg-primary after:transition-all group-hover:after:w-full"
              >
                musichk61@gmail.com
              </a>
            </li>
            <li className="group flex items-center gap-2 pt-2">
              <span className="material-symbols-outlined text-sm text-emerald-600 opacity-80 group-hover:opacity-100 transition-opacity">
                chat
              </span>
              <a
                href="https://wa.me/919624834116?text=Hello%20OldHobby!%20I%20need%20support%20with%20my%20order."
                target="_blank"
                rel="noopener noreferrer"
                className="font-label text-[10px] uppercase tracking-wider text-[#264e3d] hover:text-[#1b1b1b] font-bold transition-colors duration-300 flex items-center gap-1 group-hover:translate-x-1 transition-transform"
              >
                WhatsApp Support
                <span className="material-symbols-outlined text-[12px] font-extrabold">
                  arrow_outward
                </span>
              </a>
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
      </div>
    </footer>
  );
}
