'use client';

import { useState } from 'react';

export function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setStatus('loading');
    
    // Simulate subscription API call
    setTimeout(() => {
      setStatus('success');
      setEmail('');
    }, 1200);
  };

  if (status === 'success') {
    return (
      <div className="py-6 text-center animate-fade-in max-w-xl mx-auto">
        <p className="font-display text-2xl text-emerald-500 italic">Thank you for joining our narrative.</p>
        <p className="font-body text-xs text-white/50 mt-2 uppercase tracking-widest">
          A confirmation link has been sent to your identity.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-0 border-b border-white/20 focus-within:border-white transition-all max-w-2xl mx-auto">
      <input
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        disabled={status === 'loading'}
        className="flex-1 bg-transparent border-none py-6 px-4 font-label text-xs focus:ring-0 placeholder:text-white/30 uppercase tracking-[0.4em] text-white outline-none focus:outline-none"
        placeholder="IDENTITY@EMAIL.COM"
        type="email"
      />
      <button
        disabled={status === 'loading'}
        className="bg-transparent text-white px-12 py-6 font-label text-[11px] uppercase tracking-[0.4em] hover:text-[#3E6653] transition-colors disabled:opacity-50 font-bold"
        type="submit"
      >
        {status === 'loading' ? 'Submitting...' : 'Subscribe'}
      </button>
    </form>
  );
}
