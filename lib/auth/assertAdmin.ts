import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

const getAdminWhitelist = () => {
  return (process.env.ADMIN_WHITELIST_EMAILS ?? 'admin@oldhobby.com,partner@oldhobby.com')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
};

export async function assertAdmin(): Promise<string> {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email?.toLowerCase();

  const whitelist = getAdminWhitelist();

  if (!email || !whitelist.includes(email)) {
    throw new Error('UNAUTHORIZED: Admin access required. Email not in whitelist.');
  }

  return email;
}

export async function isWhitelistedAdmin(): Promise<boolean> {
  try {
    await assertAdmin();
    return true;
  } catch {
    return false;
  }
}
