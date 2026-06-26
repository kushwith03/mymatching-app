import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '../store/authStore';

// Prefer a dedicated socket URL, fallback to the API origin, or default to localhost
let defaultSocketUrl = 'http://localhost:3000';
try {
  if (import.meta.env.VITE_API_URL) {
    defaultSocketUrl = new URL(import.meta.env.VITE_API_URL).origin;
  }
} catch (e) {
  // Ignore URL parse errors and stick to default
}
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || defaultSocketUrl;

let socketInstance: Socket | null = null;

export const useSocket = () => {
  const { user } = useAuthStore();
  const isAuthenticated = !!user;
  const [socket, setSocket] = useState<Socket | null>(socketInstance);

  useEffect(() => {
    // Only connect if the user is authenticated and we don't already have an instance
    if (isAuthenticated && !socketInstance) {
      socketInstance = io(SOCKET_URL, {
        withCredentials: true, // Sends cookies automatically for auth
        transports: ['websocket', 'polling'], // Prefer websocket
      });

      socketInstance.on('connect', () => {
        console.log('Socket connected:', socketInstance?.id);
      });

      socketInstance.on('connect_error', (err) => {
        console.error('Socket connection error:', err.message);
      });

      socketInstance.on('disconnect', () => {
        console.log('Socket disconnected');
      });

      setSocket(socketInstance);
    }

    // If the user logs out, disconnect and clear the instance
    if (!isAuthenticated && socketInstance) {
      socketInstance.disconnect();
      socketInstance = null;
      setSocket(null);
    }

    return () => {
      // We don't disconnect on unmount of a single component using this hook
      // because we want the socket to persist globally as long as they are logged in.
    };
  }, [isAuthenticated]);

  return socket;
};
