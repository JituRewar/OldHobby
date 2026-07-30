'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { formatPrice } from '@/lib/utils';

export function SearchModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        if (res.ok) {
          const data = await res.json();
          setResults(data.products || []);
        }
      } catch (e) {
        console.error('Search error:', e);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/60 backdrop-blur-md font-body">
      <div className="bg-[#FAF9F6] border border-primary/10 w-full max-w-2xl shadow-2xl p-6 relative animate-in fade-in zoom-in-95 duration-200">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (query.trim()) {
              router.push(`/products?q=${encodeURIComponent(query.trim())}`);
              onClose();
            }
          }}
          className="flex items-center justify-between border-b border-primary/10 pb-4 mb-4"
        >
          <div className="flex items-center gap-3 flex-1">
            <span className="material-symbols-outlined text-primary/60 text-2xl">search</span>
            <input
              type="text"
              autoFocus
              placeholder="SEARCH HEAVYWEIGHT TEES, FITS, OR COLORWAYS..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-transparent text-sm font-label uppercase tracking-widest outline-none placeholder:text-primary/30"
            />
          </div>
          <button
            type="submit"
            className="hidden"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 hover:text-accent transition-colors"
            title="Close Search"
          >
            <span className="material-symbols-outlined text-2xl">close</span>
          </button>
        </form>

        <div className="max-h-[60vh] overflow-y-auto space-y-3 pr-1">
          {loading && (
            <p className="text-xs font-label uppercase tracking-widest text-secondary py-6 text-center animate-pulse">
              Searching collection...
            </p>
          )}

          {!loading && query && results.length === 0 && (
            <p className="text-xs font-label uppercase tracking-widest text-secondary py-6 text-center">
              No matching silhouettes found for &quot;{query}&quot;.
            </p>
          )}

          {!loading &&
            results.map((p) => (
              <Link
                key={p.id}
                href={`/products/${p.slug}`}
                onClick={onClose}
                className="flex items-center gap-4 p-3 hover:bg-surface transition-colors group"
              >
                <div className="relative h-14 w-12 bg-surface overflow-hidden shrink-0">
                  {p.images[0]?.url && (
                    <Image src={p.images[0].url} alt={p.title} fill className="object-cover" sizes="48px" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-label text-xs uppercase tracking-wider text-primary group-hover:text-accent transition-colors truncate">
                    {p.title}
                  </h4>
                  <p className="font-label text-[10px] text-secondary uppercase tracking-widest">
                    {p.category?.name || 'Heavyweight Cotton'}
                  </p>
                </div>
                <span className="font-body text-xs font-medium text-primary">
                  {formatPrice(p.discountPrice ?? p.basePrice)}
                </span>
              </Link>
            ))}

          {!query && (
            <div className="py-4 space-y-2">
              <span className="font-label text-[10px] uppercase tracking-[0.25em] text-secondary block">
                Popular Searches
              </span>
              <div className="flex flex-wrap gap-2 pt-1">
                {['Boxy Fit', '240 GSM Heavyweight', 'Oversized', 'Garment-Dyed'].map((term) => (
                  <button
                    key={term}
                    onClick={() => setQuery(term)}
                    className="font-label text-[10px] uppercase tracking-wider px-3 py-1.5 bg-surface hover:bg-primary hover:text-white transition-colors border border-primary/5"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
