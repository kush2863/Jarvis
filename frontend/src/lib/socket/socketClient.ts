import { io, Socket } from 'socket.io-client';
import { env } from '@/config/env';
import { getSupabase } from '@/lib/supabase';
import type { ServerToClientEvents, ClientToServerEvents } from '@/types';

type TypedSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

let socket: TypedSocket | null = null;
let currentToken: string | null = null;

/**
 * Get the current socket instance
 */
export function getSocket(): TypedSocket | null {
  return socket;
}

/**
 * Create a new socket connection with authentication
 */
async function createAuthenticatedSocket(token: string): Promise<TypedSocket> {
  // Disconnect existing socket if token changed
  if (socket && currentToken !== token) {
    socket.disconnect();
    socket = null;
  }

  if (!socket) {
    socket = io(env.NEXT_PUBLIC_SOCKET_URL, {
      autoConnect: false,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20000,
      transports: ['websocket', 'polling'],
      auth: {
        token,
      },
    });

    currentToken = token;

    // Handle auth errors
    socket.on('connect_error', (error) => {
      if (error.message === 'Authentication required' || error.message === 'Invalid authentication token') {
        console.error('Socket authentication failed:', error.message);
        // Token might be expired, try to refresh
        refreshSocketAuth();
      }
    });
  }

  return socket;
}

/**
 * Refresh socket authentication with a new token
 */
async function refreshSocketAuth(): Promise<void> {
  try {
    const supabase = getSupabase();
    const { data: { session } } = await supabase.auth.getSession();

    if (session?.access_token && socket) {
      // Update the auth token
      socket.auth = { token: session.access_token };
      currentToken = session.access_token;

      // Reconnect with new token
      if (!socket.connected) {
        socket.connect();
      }
    }
  } catch (error) {
    console.error('Failed to refresh socket auth:', error);
  }
}

/**
 * Connect socket with authentication from Supabase session
 */
export async function connectSocket(): Promise<TypedSocket | null> {
  try {
    const supabase = getSupabase();
    const { data: { session } } = await supabase.auth.getSession();

    if (!session?.access_token) {
      console.warn('No session available for socket authentication');
      return null;
    }

    const s = await createAuthenticatedSocket(session.access_token);

    if (!s.connected) {
      s.connect();
    }

    return s;
  } catch (error) {
    console.error('Failed to connect socket:', error);
    return null;
  }
}

/**
 * Disconnect the socket
 */
export function disconnectSocket(): void {
  if (socket?.connected) {
    socket.disconnect();
  }
  socket = null;
  currentToken = null;
}

/**
 * Check if socket is connected
 */
export function isSocketConnected(): boolean {
  return socket?.connected ?? false;
}

/**
 * Update socket auth when session changes
 * Call this when the auth session is refreshed
 */
export async function updateSocketAuth(): Promise<void> {
  if (!socket) return;

  try {
    const supabase = getSupabase();
    const { data: { session } } = await supabase.auth.getSession();

    if (session?.access_token) {
      socket.auth = { token: session.access_token };
      currentToken = session.access_token;

      // If disconnected, reconnect with new token
      if (!socket.connected) {
        socket.connect();
      }
    }
  } catch (error) {
    console.error('Failed to update socket auth:', error);
  }
}
