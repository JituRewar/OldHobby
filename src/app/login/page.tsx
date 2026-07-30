'use client';

import { useState, Suspense } from 'react';
import { signIn } from 'next-auth/react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ShieldCheck, ArrowLeft, Mail, Key } from 'lucide-react';
import Link from 'next/link';

function LoginForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const callbackUrl = searchParams.get('callbackUrl') || '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setLoading(true);
    setError('');

    try {
      const res = await signIn('credentials', {
        email,
        password,
        redirect: false,
        callbackUrl,
      });

      if (res?.error) {
        setError(res.error === 'CredentialsSignin' ? 'Invalid email or password.' : res.error);
        setLoading(false);
      } else if (res?.url) {
        // Whitelisted admins route to /admin, customers route to callbackUrl or /products
        const whitelist = ['jiturewar9@gmail.com', 'partner@oldhobby.com', 'admin@oldhobby.com'];
        const userEmail = email.toLowerCase().trim();
        if (whitelist.includes(userEmail)) {
          router.push('/admin');
        } else {
          router.push(callbackUrl === '/admin' ? '/account' : callbackUrl);
        }
      }
    } catch (err) {
      setError('An unexpected error occurred.');
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    try {
      await signIn('google', { callbackUrl });
    } catch (err) {
      setError('Failed to sign in with Google.');
      setGoogleLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md shadow-xl border-[#E2E8F0] font-satoshi bg-white rounded-[28px] overflow-hidden">
      <CardHeader className="space-y-2 text-center bg-[#FBF9F5] border-b border-[#E2E8F0] pt-8 pb-6 px-6">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#D97706]/10 text-[#D97706] border border-[#D97706]/30 shadow-sm">
          <ShieldCheck className="h-7 w-7" />
        </div>
        <CardTitle className="text-2xl font-serif font-black tracking-tight text-[#1E293B]">
          Sign In to Old<span className="text-[#D97706]">Hobby</span>
        </CardTitle>
        <CardDescription className="text-xs text-[#64748B] font-medium leading-relaxed max-w-xs mx-auto">
          Sign in to access your order dashboard, member benefits, and admin portal.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5 p-6 sm:p-8">
        {error && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-600 font-bold text-center">
            {error}
          </div>
        )}

        {/* Google Sign In */}
        <Button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={googleLoading}
          variant="outline"
          className="w-full font-bold h-12 rounded-full border-[#CBD5E1] hover:bg-[#F8FAFC] text-[#1E293B] shadow-sm flex items-center justify-center gap-3 transition-all"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          {googleLoading ? 'Connecting to Google...' : 'Continue with Google'}
        </Button>

        <div className="relative flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-[#E2E8F0]" />
          </div>
          <span className="relative bg-white px-3 text-[11px] font-black uppercase text-[#94A3B8] tracking-wider">
            or sign in with email
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5 text-left">
            <label htmlFor="email" className="text-xs font-bold text-[#1E293B] flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-[#D97706]" /> Email Address
            </label>
            <input
              id="email"
              type="email"
              required
              placeholder="admin@oldhobby.com or user@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] transition-all"
            />
          </div>

          <div className="space-y-1.5 text-left">
            <label htmlFor="password" className="text-xs font-bold text-[#1E293B] flex items-center gap-1.5">
              <Key className="h-3.5 w-3.5 text-[#D97706]" /> Password
            </label>
            <input
              id="password"
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] transition-all"
            />
          </div>

          <div className="text-right">
            <Link
              href="/forgot-password"
              className="text-xs font-extrabold text-[#D97706] hover:underline"
            >
              Forgot Password?
            </Link>
          </div>

          <Button
            type="submit"
            className="w-full font-extrabold h-12 rounded-full bg-[#1E293B] text-white hover:bg-[#D97706] shadow-md transition-all mt-2"
            disabled={loading}
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </Button>
        </form>

        <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 text-[11px] text-[#64748B]">
          <p className="font-bold text-[#1E293B] mb-0.5">Testing Access:</p>
          First login for whitelisted admins (<span className="font-mono text-[#D97706]">admin@oldhobby.com</span>) sets your password in the database. Customer emails must register first.
        </div>

        <div className="pt-2 text-center space-y-2">
          <p className="text-xs font-medium text-[#64748B]">
            Don&apos;t have an account yet?{' '}
            <Link href="/signup" className="font-extrabold text-[#D97706] hover:underline">
              Create Account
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
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FBF9F5] px-4 py-12">
      <Suspense fallback={<div className="text-sm font-bold text-[#64748B]">Loading login form...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
