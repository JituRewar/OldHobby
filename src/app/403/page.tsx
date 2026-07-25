import Link from 'next/link';
import { ShieldAlert, ArrowLeft, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function AccessDeniedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <Card className="w-full max-w-md text-center border-destructive/20 shadow-xl">
        <CardHeader className="space-y-3">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <ShieldAlert className="h-8 w-8" />
          </div>
          <CardTitle className="text-3xl font-extrabold text-foreground tracking-tight">403 — Access Denied</CardTitle>
          <CardDescription className="text-sm text-muted-foreground">
            You do not have permission to access the OldHobby Admin Dashboard.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="rounded-lg bg-muted/60 p-4 text-xs text-muted-foreground text-left space-y-2">
            <div className="flex items-center gap-1.5 font-semibold text-foreground">
              <Lock className="h-3.5 w-3.5 text-destructive" /> Security Notice
            </div>
            <p>
              Access to <code className="bg-background px-1 py-0.5 rounded border">/admin</code> is strictly restricted to pre-approved partner emails specified in <code className="bg-background px-1 py-0.5 rounded border">ADMIN_WHITELIST_EMAILS</code>.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild variant="outline" className="w-full sm:w-auto">
              <Link href="/login">
                Sign In with Different Account
              </Link>
            </Button>
            <Button asChild className="w-full sm:w-auto">
              <Link href="/">
                <ArrowLeft className="mr-1.5 h-4 w-4" /> Return to Storefront
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
