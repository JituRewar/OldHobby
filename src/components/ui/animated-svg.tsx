'use client';

import React from 'react';
import { useSyncStore } from '@/lib/store/sync-store';

export const SVGatorSyncPulseRing: React.FC<{ size?: number }> = ({ size = 20 }) => {
  const { isSyncing } = useSyncStore();

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={isSyncing ? 'animate-svgator-spin' : ''}
      >
        <circle
          cx="16"
          cy="16"
          r="13"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="80"
          strokeDashoffset="20"
          className="text-sky-500 opacity-30"
        />
        <circle
          cx="16"
          cy="16"
          r="13"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          className="text-sky-400 animate-svgator-dash"
        />
        <circle cx="16" cy="16" r="4" fill="#38bdf8" className="animate-svgator-pulse" />
      </svg>
    </div>
  );
};

export const SVGatorAuthenticityBadge: React.FC<{ size?: number }> = ({ size = 32 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="inline-block align-middle"
    >
      <circle
        cx="24"
        cy="24"
        r="20"
        stroke="url(#badgeGrad)"
        strokeWidth="2.5"
        strokeDasharray="125"
        className="animate-svgator-dash"
      />
      <path
        d="M16 24L21 29L32 18"
        stroke="#38bdf8"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="animate-svgator-pulse"
      />
      <defs>
        <linearGradient id="badgeGrad" x1="0" y1="0" x2="48" y2="48">
          <stop stopColor="#38bdf8" />
          <stop offset="1" stopColor="#818cf8" />
        </linearGradient>
      </defs>
    </svg>
  );
};

export const SVGatorLiveSyncNotificationBadge: React.FC = () => {
  const { isSyncing, lastSyncedAction } = useSyncStore();

  if (!isSyncing) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-full bg-slate-900/95 border border-sky-500/40 px-4 py-2.5 shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-bottom-4 duration-300">
      <SVGatorSyncPulseRing size={20} />
      <div className="flex flex-col">
        <span className="text-xs font-bold text-sky-400 uppercase tracking-wider">Sync Everywhere Active</span>
        <span className="text-xs text-slate-200">{lastSyncedAction || 'Cross-tab state synchronized'}</span>
      </div>
    </div>
  );
};
