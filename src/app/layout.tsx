import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { SessionProvider } from '@/components/providers/session-provider';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'OldHobby — Rare & Vintage Collectibles E-Commerce Platform',
  description: 'Curated marketplace for vintage hobbies, rare collectibles, and timeless gear.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className={`${inter.className} min-h-full flex flex-col bg-background text-foreground antialiased`}>
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
