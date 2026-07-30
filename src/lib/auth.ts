import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import { prisma } from '@/lib/prisma';
import { hashPassword, verifyPassword } from '@/lib/auth/passwordUtils';

export function isWhitelistedAdmin(email?: string | null): boolean {
  if (!email) return false;
  const whitelist = (process.env.ADMIN_WHITELIST_EMAILS ?? 'admin@oldhobby.com,partner@oldhobby.com')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  return whitelist.includes(email.trim().toLowerCase());
}

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || 'mock-google-client-id',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'mock-google-client-secret',
    }),
    CredentialsProvider({
      name: 'Email Sign-In',
      credentials: {
        email: { label: 'Email', type: 'email', placeholder: 'user@oldhobby.com' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Please enter both email and password.');
        }

        const email = credentials.email.trim().toLowerCase();
        const password = credentials.password;
        const isWhitelisted = isWhitelistedAdmin(email);

        // Fetch user from DB
        let user = await prisma.user.findUnique({
          where: { email },
        });

        if (isWhitelisted) {
          if (!user) {
            // First time login for whitelisted admin -> Create user and save password
            const passwordHash = hashPassword(password);
            user = await prisma.user.create({
              data: {
                email,
                name: email.split('@')[0],
                passwordHash,
                role: 'ADMIN',
              },
            });
            console.log(`[AUTH] Whitelisted Admin "${email}" registered on first login.`);
          } else if (!user.passwordHash) {
            // User exists but has no password (e.g. Google-registered) -> Set password
            const passwordHash = hashPassword(password);
            user = await prisma.user.update({
              where: { id: user.id },
              data: {
                passwordHash,
                role: 'ADMIN',
              },
            });
            console.log(`[AUTH] Whitelisted Admin "${email}" password set on first credentials login.`);
          } else {
            // Admin exists with password -> Verify password
            const isMatch = verifyPassword(password, user.passwordHash);
            if (!isMatch) {
              throw new Error('Incorrect password. Access denied.');
            }
          }
        } else {
          // Regular Customer -> Must be registered
          if (!user) {
            throw new Error('No account found with this email. Please register first.');
          }
          if (!user.passwordHash) {
            throw new Error('This account was created via Google. Please log in with Google.');
          }
          const isMatch = verifyPassword(password, user.passwordHash);
          if (!isMatch) {
            throw new Error('Incorrect password. Access denied.');
          }
        }

        return {
          id: user.id,
          name: user.name || email.split('@')[0],
          email: user.email,
        };
      },
    }),
  ],
  session: {
    strategy: 'jwt',
  },
  pages: {
    signIn: '/login',
    error: '/403',
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user?.email) {
        token.email = user.email;
        token.isAdmin = isWhitelistedAdmin(user.email);
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        if (token.email) session.user.email = token.email;
        (session.user as any).isAdmin = !!token.isAdmin;
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      // Allows relative callback URLs
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      // Allows callback URLs on the same origin
      else if (new URL(url).origin === baseUrl) return url;
      return baseUrl;
    },
  },
  secret: process.env.NEXTAUTH_SECRET || 'oldhobby-development-secret-key-change-me',
};
