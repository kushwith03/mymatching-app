import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '../store/authStore';

// Assuming the API is on port 3000 during dev, or same domain in prod
const SOCKET_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:3000';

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
