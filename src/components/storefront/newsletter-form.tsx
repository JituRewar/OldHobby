'use client';

import { useState } from 'react';

export function NewsletterForm() {
  const [subscribed, setSubscribed] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubscribed(true);
    setTimeout(() => setSubscribed(false), 4000);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col md:flex-row gap-0 border-b border-primary/20 focus-within:border-accent transition-colors"
    >
      <input
        className="flex-1 bg-transparent border-none py-5 px-4 font-body text-sm focus:ring-0 placeholder:text-primary/30 uppercase tracking-widest outline-none"
        placeholder="EMAIL ADDRESS"
        type="email"
        required
      />
      <button
        className="bg-transparent text-primary px-8 py-5 font-label text-[11px] uppercase tracking-[0.3em] hover:text-accent transition-colors"
        type="submit"
      >
        {subscribed ? 'Subscribed ✓' : 'Subscribe'}
      </button>
    </form>
  );
}
