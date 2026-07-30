'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { KeyRound, ArrowLeft, Mail, AlertCircle, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { forgotPassword } from '@/lib/auth/credentialsActions';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [devLink, setDevLink] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    setError(null);
    setMessage(null);
    setDevLink(null);

    try {
      const res = await forgotPassword(email);
      setLoading(false);

      if (res.success) {
        setMessage(res.message || 'Verification link generated.');
        if (res.devLink) {
          setDevLink(res.devLink);
        }
      } else {
        setError(res.error || 'Failed to submit request.');
      }
    } catch (err) {
      setError('An unexpected error occurred.');
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FBF9F5] px-4 py-12">
      <Card className="w-full max-w-md shadow-xl border-[#E2E8F0] font-satoshi bg-white rounded-[28px] overflow-hidden">
        <CardHeader className="space-y-2 text-center bg-[#FBF9F5] border-b border-[#E2E8F0] pt-8 pb-6 px-6">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#D97706]/10 text-[#D97706] border border-[#D97706]/30 shadow-sm">
            <KeyRound className="h-7 w-7" />
          </div>
          <CardTitle className="text-2xl font-serif font-black tracking-tight text-[#1E293B]">
            Reset Password
          </CardTitle>
          <CardDescription className="text-xs text-[#64748B] font-medium leading-relaxed max-w-xs mx-auto">
            Enter your email address and we&apos;ll generate a link to reset your account password.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5 p-6 sm:p-8">
          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-600 font-bold text-center flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {message && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-700 font-bold space-y-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>{message}</span>
              </div>
              {devLink && (
                <div className="pt-2 border-t border-emerald-200 mt-2 bg-emerald-100/50 p-2.5 rounded-lg space-y-1">
                  <p className="text-[10px] uppercase tracking-wider text-emerald-800 font-extrabold">Development Helper Link:</p>
                  <p className="font-medium text-slate-700 text-[11px]">Since no mail server is configured locally, you can reset directly here:</p>
                  <Link href={devLink} className="text-[#D97706] hover:underline font-mono text-[11px] block break-all pt-1">
                    {window.location.origin}{devLink}
                  </Link>
                </div>
              )}
            </div>
          )}

          {!message && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5 text-left">
                <label htmlFor="email" className="text-xs font-bold text-[#1E293B] flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-[#D97706]" /> Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  placeholder="Enter your registered email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] transition-all"
                />
              </div>

              <Button
                type="submit"
                className="w-full font-extrabold h-12 rounded-full bg-[#1E293B] text-white hover:bg-[#D97706] shadow-md transition-all mt-2"
                disabled={loading}
              >
                {loading ? 'Submitting Request...' : 'Send Reset Link'}
              </Button>
            </form>
          )}

          <div className="pt-2 text-center space-y-2">
            <p className="text-xs font-medium text-[#64748B]">
              Remembered your password?{' '}
              <Link href="/login" className="font-extrabold text-[#D97706] hover:underline">
                Sign In
              </Link>
            </p>

            <div>
              <Link href="/" className="inline-flex items-center text-xs font-bold text-[#94A3B8] hover:text-[#1E293B] transition-colors">
                <ArrowLeft className="mr-1 h-3.5 w-3.5" /> Back to Storefront
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
