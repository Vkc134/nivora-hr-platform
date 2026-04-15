import React, { useState, useEffect, useRef } from "react";
import { useWebSocketContext } from "@/contexts/WebSocketContext";

const NotificationBell = ({ notifications: propNotifications, isConnected: propIsConnected, onClearAll }) => {
  const context = useWebSocketContext();
  
  const notifications = propNotifications !== undefined ? propNotifications : context.notifications;
  const isConnected = propIsConnected !== undefined ? propIsConnected : context.isConnected;
  const clearNotifications = onClearAll || context.clearNotifications;
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const getTimeAgo = (dateStr) => {
    if (!dateStr) return "";
    const now = new Date();
    const past = new Date(dateStr);
    const diffInSeconds = Math.floor((now - past) / 1000);

    if (diffInSeconds < 60) return "just now";
    const minutes = Math.floor(diffInSeconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const getBorderColor = (type) => {
    switch (type) {
      case "transactional":
        return "#3b82f6"; // blue-500
      case "workflow":
        return "#a855f7"; // purple-500
      case "engagement":
        return "#22c55e"; // green-500
      case "marketing":
        return "#f59e0b"; // amber-500
      default:
        return "#94a3b8"; // slate-400
    }
  };

  const handleNotificationClick = (actionUrl) => {
    if (actionUrl) {
      window.location.href = actionUrl;
    }
    setIsOpen(false);
  };

  const notificationCount = notifications.length;
  const displayCount = notificationCount > 99 ? "99+" : notificationCount;

  return (
    <div className="relative inline-block" ref={dropdownRef}>
      {/* Bell Icon Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-600 hover:text-gray-900 focus:outline-none transition-colors duration-200"
        aria-label="Notifications"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="1.5"
          stroke="currentColor"
          className="w-6 h-6"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0"
          />
        </svg>

        {notificationCount > 0 && (
          <span className="absolute top-1 right-1 flex items-center justify-center px-1.5 py-0.5 text-[10px] font-bold leading-none text-white bg-red-500 rounded-full border-2 border-white">
            {displayCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-gray-100 z-50 overflow-hidden transform transition-all duration-200 ease-out origin-top-right">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50 bg-gray-50/50">
            <div className="flex flex-col">
              <span className="text-sm font-bold text-gray-900">Live Notifications</span>
              <div className="flex items-center mt-0.5 space-x-1.5">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isConnected ? "bg-green-500 animate-pulse" : "bg-gray-400"
                  }`}
                ></span>
                <span className="text-[10px] font-medium text-gray-500">
                  {isConnected ? "Live" : "Reconnecting..."}
                </span>
              </div>
            </div>
            {notificationCount > 0 && (
              <button
                onClick={() => {
                  clearNotifications?.();
                  setIsOpen(false);
                }}
                className="text-[11px] font-bold text-blue-600 hover:text-blue-800 transition-colors uppercase tracking-wider"
              >
                Clear all
              </button>
            )}
          </div>

          {/* List */}
          <div className="max-h-[400px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-200">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
                <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mb-3">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="1.5"
                    stroke="currentColor"
                    className="w-6 h-6 text-gray-300"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0"
                    />
                  </svg>
                </div>
                <p className="text-sm font-medium text-gray-400 italic">No new notifications</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {notifications.map((notif) => (
                  <div
                    key={notif.id}
                    onClick={() => handleNotificationClick(notif.action_url)}
                    className={`group relative px-4 py-3 hover:bg-gray-50/80 transition-all cursor-pointer border-l-4`}
                    style={{ borderLeftColor: getBorderColor(notif.notif_type) }}
                  >
                    <div className="flex flex-col space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                          {notif.title}
                        </span>
                        <span className="text-[10px] font-medium text-gray-400 whitespace-nowrap">
                          {getTimeAgo(notif.created_at)}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">
                        {notif.message}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer - Optional: View History */}
          <div className="p-3 bg-gray-50/30 border-t border-gray-50 text-center">
             <button className="text-[10px] font-black uppercase tracking-[2px] text-gray-400 hover:text-primary transition-colors">
               Archived Alerts
             </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
