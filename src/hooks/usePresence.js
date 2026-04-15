import { useMemo } from "react";

/**
 * usePresence hook
 * 
 * Simple helper to check if a specific user is currently online based 
 * on the provided onlineUsers array from the WebSocket connection.
 * 
 * @param {Array<string>} onlineUsers - List of currently connected user IDs
 * @param {string|UUID} userId - The target user ID to check
 * @returns {boolean} isOnline
 */
export const usePresence = (onlineUsers, userId) => {
  return useMemo(() => {
    if (!userId || !Array.isArray(onlineUsers)) return false;
    const targetId = String(userId);
    return onlineUsers.includes(targetId);
  }, [onlineUsers, userId]);
};
