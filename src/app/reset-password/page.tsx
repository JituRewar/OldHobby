'use client';

import { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ShieldAlert, ArrowLeft, Key, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { resetPassword } from '@/lib/auth/credentialsActions';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setError('Invalid or missing password reset token.');
      return;
    }
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const res = await resetPassword(token, password);
      setLoading(false);

      if (res.success) {
        setMessage('Your password has been reset successfully! You can now sign in with your new password.');
        setPassword('');
        setConfirmPassword('');
      } else {
        setError(res.error || 'Failed to reset password.');
      }
    } catch (err) {
      setError('An unexpected error occurred.');
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <Card className="w-full max-w-md shadow-xl border-[#E2E8F0] font-satoshi bg-white rounded-[28px] overflow-hidden">
        <CardHeader className="space-y-2 text-center bg-[#FBF9F5] border-b border-[#E2E8F0] pt-8 pb-6 px-6">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 shadow-sm">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <CardTitle className="text-2xl font-serif font-black tracking-tight text-[#1E293B]">
            Invalid Request
          </CardTitle>
          <CardDescription className="text-xs text-[#64748B] font-medium leading-relaxed max-w-xs mx-auto">
            The reset token is missing. Please check your link or request a new password reset.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6 sm:p-8 text-center space-y-4">
          <Button asChild className="w-full font-bold h-12 rounded-full bg-[#1E293B] text-white hover:bg-[#D97706] shadow-md transition-all">
            <Link href="/forgot-password">Request Reset Link</Link>
          </Button>
          <Link href="/login" className="inline-flex items-center text-xs font-bold text-[#94A3B8] hover:text-[#1E293B] transition-colors">
            <ArrowLeft className="mr-1 h-3.5 w-3.5" /> Back to Sign In
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md shadow-xl border-[#E2E8F0] font-satoshi bg-white rounded-[28px] overflow-hidden">
      <CardHeader className="space-y-2 text-center bg-[#FBF9F5] border-b border-[#E2E8F0] pt-8 pb-6 px-6">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#D97706]/10 text-[#D97706] border border-[#D97706]/30 shadow-sm">
          <Key className="h-7 w-7" />
        </div>
        <CardTitle className="text-2xl font-serif font-black tracking-tight text-[#1E293B]">
          Choose New Password
        </CardTitle>
        <CardDescription className="text-xs text-[#64748B] font-medium leading-relaxed max-w-xs mx-auto">
          Please enter and confirm your new password below.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5 p-6 sm:p-8">
        {error && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-600 font-bold text-center">
            {error}
          </div>
        )}

        {message && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-700 font-bold space-y-3 text-center">
            <div className="flex items-center justify-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>Password Updated</span>
            </div>
            <p className="text-[#64748B] font-normal leading-relaxed">{message}</p>
            <Button asChild className="w-full font-bold h-12 rounded-full bg-[#1E293B] text-white hover:bg-[#D97706] shadow-md transition-all mt-2">
              <Link href="/login">Go to Sign In</Link>
            </Button>
          </div>
        )}

        {!message && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5 text-left">
              <label htmlFor="password" className="text-xs font-bold text-[#1E293B] flex items-center gap-1.5">
                <Key className="h-3.5 w-3.5 text-[#D97706]" /> New Password
              </label>
              <input
                id="password"
                type="password"
                required
                placeholder="•••••••• (min 6 chars)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] transition-all"
              />
            </div>

            <div className="space-y-1.5 text-left">
              <label htmlFor="confirmPassword" className="text-xs font-bold text-[#1E293B] flex items-center gap-1.5">
                <Key className="h-3.5 w-3.5 text-[#D97706]" /> Confirm Password
              </label>
              <input
                id="confirmPassword"
                type="password"
                required
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] transition-all"
              />
            </div>

            <Button
              type="submit"
              className="w-full font-extrabold h-12 rounded-full bg-[#1E293B] text-white hover:bg-[#D97706] shadow-md transition-all mt-2"
              disabled={loading}
            >
              {loading ? 'Updating Password...' : 'Reset Password'}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FBF9F5] px-4 py-12">
      <Suspense fallback={<div className="text-sm font-bold text-[#64748B]">Loading reset form...</div>}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
