import { useEffect, useRef, useState } from "react";

const WS_BASE = import.meta.env.VITE_WS_URL || (window.location.protocol === "https:" ? "wss://" : "ws://") + window.location.host;


export const useWebSocket = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const ws = useRef(null);

  const clearNotifications = () => setNotifications([]);

  useEffect(() => {
    console.log("[useWebSocket] Initializing WebSocket hook...");
    const token = sessionStorage.getItem("auth_token");

    if (!token) {
      console.warn("[useWebSocket] No token found in sessionStorage, skipping connection.");

      return;
    }

    let reconnectTimeout = null;

    const connect = () => {
      const wsUrl = `${WS_BASE}/api/ws?token=${token}`;

      console.log("[useWebSocket] Attempting connection to:", wsUrl);
      
      const socket = new WebSocket(wsUrl);
      ws.current = socket;

      socket.onopen = (event) => {
        console.log("[useWebSocket] Connection opened successfully:", event);
        setIsConnected(true);
        if (reconnectTimeout) clearTimeout(reconnectTimeout);
      };

      socket.onclose = (event) => {
        console.warn(`[useWebSocket] Disconnected! Code: ${event.code}, Reason: ${event.reason || "None"}. Retrying in 5s...`);
        setIsConnected(false);
        reconnectTimeout = setTimeout(connect, 5000);
      };

      socket.onerror = (error) => {
        console.error("[useWebSocket] WebSocket Error detected:", error);
        setIsConnected(false);
        // On error, let the onclose handler handle the reconnect
        socket.close();
      };

      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log("[useWebSocket] Message received:", data.type);
          const { type } = data;

          switch (type) {
            case "connected":
              setIsConnected(true);
              break;
            case "notification":
              setNotifications((prev) => {
                const isDuplicate = prev.some(n => n.id === data.id);
                if (isDuplicate) return prev;
                return [data, ...prev].slice(0, 50);
              });
              break;
            case "presence":
              if (data.user_ids) setOnlineUsers(data.user_ids);
              break;
            default:
              console.log("[useWebSocket] Unhandled event type:", data);
              break;
          }
        } catch (err) {
          console.error("[useWebSocket] JSON Parse Error:", err, event.data);
        }
      };
    };

    connect();

    return () => {
      console.log("[useWebSocket] Cleanup: Closing WebSocket");
      if (reconnectTimeout) clearTimeout(reconnectTimeout);
      if (ws.current) {
        ws.current.close();
      }
    };
  }, []);

  return { isConnected, notifications, onlineUsers, clearNotifications };
};

