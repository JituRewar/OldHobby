'use client';

import { create } from 'zustand';

interface SyncState {
  lastSyncedAction: string | null;
  lastSyncedTimestamp: number | null;
  isSyncing: boolean;
  notifySync: (actionName: string) => void;
}

export const useSyncStore = create<SyncState>((set) => ({
  lastSyncedAction: null,
  lastSyncedTimestamp: null,
  isSyncing: false,

  notifySync: (actionName: string) => {
    set({
      lastSyncedAction: actionName,
      lastSyncedTimestamp: Date.now(),
      isSyncing: true,
    });

    setTimeout(() => {
      set({ isSyncing: false });
    }, 2000);
  },
}));

// Cross-tab BroadcastChannel Singleton
const SYNC_CHANNEL_NAME = 'oldhobby-global-sync-channel';

let syncChannel: BroadcastChannel | null = null;

if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
  syncChannel = new BroadcastChannel(SYNC_CHANNEL_NAME);
}

export function broadcastSyncEvent(eventType: string, payload?: any) {
  if (syncChannel) {
    try {
      syncChannel.postMessage({
        type: eventType,
        payload,
        timestamp: Date.now(),
      });
    } catch (e) {
      console.warn('BroadcastChannel error:', e);
    }
  }
}

export function subscribeToSyncEvents(onEvent: (type: string, payload?: any) => void) {
  if (typeof window === 'undefined' || !('BroadcastChannel' in window)) return () => {};

  const channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
  const handler = (event: MessageEvent) => {
    if (event.data && event.data.type) {
      onEvent(event.data.type, event.data.payload);
      useSyncStore.getState().notifySync(event.data.type);
    }
  };

  channel.addEventListener('message', handler);

  return () => {
    channel.removeEventListener('message', handler);
    channel.close();
  };
}
