'use server';

import { randomBytes } from 'crypto';
import { prisma } from '@/lib/prisma';
import { isWhitelistedAdmin } from '@/lib/auth';
import { hashPassword } from './passwordUtils';

export async function registerUser(formData: { name: string; email: string; password: string }) {
  const { name, email, password } = formData;
  const cleanEmail = email.trim().toLowerCase();
  
  if (!name.trim() || !cleanEmail || !password || password.length < 6) {
    return { success: false, error: 'Invalid input. Password must be at least 6 characters.' };
  }

  try {
    const existing = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (existing) {
      return { success: false, error: 'Email address is already registered.' };
    }

    const passwordHash = hashPassword(password);
    const isAdmin = isWhitelistedAdmin(cleanEmail);

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: cleanEmail,
        passwordHash,
        role: isAdmin ? 'ADMIN' : 'CUSTOMER',
      },
    });

    return { success: true, user: { id: user.id, email: user.email } };
  } catch (error: any) {
    console.error('Registration error:', error);
    return { success: false, error: error?.message || 'Failed to register user.' };
  }
}

export async function forgotPassword(email: string) {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail) {
    return { success: false, error: 'Email is required.' };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (!user) {
      // Return success to prevent email enumeration, but add dev helper
      return { 
        success: true, 
        message: 'If the email is registered, a password reset link has been generated.',
        devLink: null 
      };
    }

    const token = randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + 3600000); // 1 hour from now

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken: token,
        resetTokenExpires: expires,
      },
    });

    const resetLink = `/reset-password?token=${token}`;
    console.log(`[DEV] Password reset link for ${cleanEmail}: ${resetLink}`);

    return { 
      success: true, 
      message: 'Password reset link generated successfully.',
      devLink: resetLink 
    };
  } catch (error: any) {
    console.error('Forgot password error:', error);
    return { success: false, error: error?.message || 'Something went wrong.' };
  }
}

export async function resetPassword(token: string, newPassword: string) {
  if (!token || !newPassword || newPassword.length < 6) {
    return { success: false, error: 'Invalid token or password (min 6 characters).' };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { resetToken: token },
    });

    if (!user || !user.resetTokenExpires || user.resetTokenExpires < new Date()) {
      return { success: false, error: 'Reset link is invalid or has expired.' };
    }

    const passwordHash = hashPassword(newPassword);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        resetToken: null,
        resetTokenExpires: null,
      },
    });

    return { success: true };
  } catch (error: any) {
    console.error('Reset password error:', error);
    return { success: false, error: error?.message || 'Failed to reset password.' };
  }
}
