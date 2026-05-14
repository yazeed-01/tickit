import { useEffect, useRef } from 'react';
import { useAuthStore } from '../store/auth';
import { getSocket } from '../lib/socket';
import type { Socket } from 'socket.io-client';

export function useSocket() {
  const token = useAuthStore((s) => s.accessToken);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!token) return;
    const s = getSocket(token);
    socketRef.current = s;
    return () => {
      // keep socket alive between page changes
    };
  }, [token]);

  return socketRef.current ?? getSocket(token);
}
