import { io, type Socket } from 'socket.io-client';
import { tokenStorage } from '../storage/tokenStorage';
import type { CompanionMessagePayload } from '../services/companion.service';

// ── Config ────────────────────────────────────────────────────────

const SOCKET_URL = 'https://garden-be.vercel.app';
// const SOCKET_URL = 'http://192.168.1.199:3000'; // local dev

// ── Event Types ───────────────────────────────────────────────────

export interface CompanionMatchedPayload {
  companionshipId: string;
  partnerId: string;
  partnerName: string | null;
  partnerAvatar: string | null;
}

export interface CompanionEndedPayload {
  companionshipId: string;
  reason?: string;
}

export interface CompanionReadPayload {
  readByUserId: string;
}

type CompanionEventHandlers = {
  onMessage?: (msg: CompanionMessagePayload) => void;
  onMatched?: (payload: CompanionMatchedPayload) => void;
  onEnded?: (payload: CompanionEndedPayload) => void;
  onRead?: (payload: CompanionReadPayload) => void;
};

// ── Singleton Socket ──────────────────────────────────────────────

let socket: Socket | null = null;

/**
 * Connect to /companion namespace with JWT auth
 */
export async function connectCompanionSocket(
  handlers: CompanionEventHandlers,
): Promise<Socket> {
  // Disconnect existing if any
  if (socket?.connected) {
    socket.disconnect();
  }

  const token = await tokenStorage.getAccessToken();
  if (!token) {
    throw new Error('No access token available');
  }

  socket = io(`${SOCKET_URL}/companion`, {
    auth: { token },
    transports: ['websocket'],
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 2000,
  });

  socket.on('connect', () => {
    console.log('[CompanionSocket] Connected:', socket?.id);
  });

  socket.on('connect_error', (err) => {
    console.warn('[CompanionSocket] Connect error:', err.message);
  });

  socket.on('disconnect', (reason) => {
    console.log('[CompanionSocket] Disconnected:', reason);
  });

  // App-level events
  if (handlers.onMessage) {
    socket.on('companion:message', handlers.onMessage);
  }
  if (handlers.onMatched) {
    socket.on('companion:matched', handlers.onMatched);
  }
  if (handlers.onEnded) {
    socket.on('companion:ended', handlers.onEnded);
  }
  if (handlers.onRead) {
    socket.on('companion:read', handlers.onRead);
  }

  return socket;
}

/**
 * Join a specific companionship chat room
 */
export function joinCompanionRoom(companionshipId: string): void {
  if (socket?.connected) {
    socket.emit('companion:join', companionshipId);
  }
}

/**
 * Leave a companionship chat room
 */
export function leaveCompanionRoom(companionshipId: string): void {
  if (socket?.connected) {
    socket.emit('companion:leave', companionshipId);
  }
}

/**
 * Disconnect companion socket
 */
export function disconnectCompanionSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
    console.log('[CompanionSocket] Disconnected manually');
  }
}

/**
 * Get the current socket instance
 */
export function getCompanionSocket(): Socket | null {
  return socket;
}
