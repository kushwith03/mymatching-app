import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { io, Socket } from "socket.io-client";
import { useAuthStore } from "@/store/authStore";

// Prefer a dedicated socket URL, fallback to the API origin, or default to localhost
let defaultSocketUrl = "http://localhost:3000";
try {
  if (import.meta.env.VITE_API_URL) {
    defaultSocketUrl = new URL(import.meta.env.VITE_API_URL).origin;
  }
// eslint-disable-next-line @typescript-eslint/no-unused-vars
} catch (e) {
  // Ignore URL parse errors and stick to default
}
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || defaultSocketUrl;

const SocketContext = createContext<Socket | null>(null);

export const SocketProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuthStore();
  const isAuthenticated = !!user;
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    let newSocket: Socket | null = null;

    if (isAuthenticated) {
      newSocket = io(SOCKET_URL, {
        withCredentials: true,
        transports: ["websocket", "polling"],
      });

      newSocket.on("connect", () => {
        console.log("Socket connected:", newSocket?.id);
      });

      newSocket.on("connect_error", (err) => {
        console.error("Socket connection error:", err.message);
      });

      newSocket.on("disconnect", () => {
        console.log("Socket disconnected");
      });

      setSocket(newSocket);
    }

    return () => {
      if (newSocket) {
        newSocket.disconnect();
      }
      setSocket(null);
    };
  }, [isAuthenticated]);

  return (
    <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useSocket = () => {
  const context = useContext(SocketContext);
  return context; // Context will be null if used outside SocketProvider or not authenticated
};
