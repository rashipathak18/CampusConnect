
import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import { io } from "socket.io-client";
import axios from "axios";
import { useAuth } from "./AuthContext";
import {
  API_URL as API_ROOT,
  SOCKET_URL
} from "../config/api.js";

const NotificationContext = createContext(null);

const API_URL = `${API_ROOT}/notifications`;

export function NotificationProvider({ children }) {
  const { token } = useAuth();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!token) {
      setNotifications([]);
      setUnreadCount(0);
      setConnected(false);
      return;
    }

    const headers = {
      Authorization: `Bearer ${token}`
    };

    let active = true;

    // Fetch existing notifications
    const fetchNotifications = async () => {
      try {
        const response = await axios.get(API_URL, { headers });

        if (!active) return;

        setNotifications(response.data.notifications);
        setUnreadCount(response.data.unreadCount);
      } catch (error) {
        console.error("Notification fetch failed:", error);
      }
    };

    fetchNotifications();

    // Connect Socket.IO
   const socket = io(SOCKET_URL, {
      autoConnect: false,
      auth: { token }
    });

    socket.on("connect", () => {
      setConnected(true);
      console.log("Notification socket connected!");
    });

    socket.on("disconnect", () => {
      setConnected(false);
    });

    socket.on("connect_error", (error) => {
      setConnected(false);
      console.error("Socket connection error:", error.message);
    });

    // Receive new notification
    socket.on("notification:new", (notification) => {
      setNotifications((prev) => [
        notification,
        ...prev.filter((item) => item._id !== notification._id)
      ]);

      if (!notification.isRead) {
        setUnreadCount((prev) => prev + 1);
      }
    });

    socket.connect();

    return () => {
      active = false;
      socket.disconnect();
    };
  }, [token]);

  // Mark one notification as read
  async function markAsRead(id) {
    try {
      await axios.patch(
        `${API_URL}/${id}/read`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setNotifications((prev) =>
        prev.map((item) =>
          item._id === id
            ? { ...item, isRead: true }
            : item
        )
      );

      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error("Unable to mark notification as read:", error);
    }
  }

  // Mark all notifications as read
  async function markAllAsRead() {
    try {
      await axios.patch(
        `${API_URL}/read-all`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setNotifications((prev) =>
        prev.map((item) => ({
          ...item,
          isRead: true
        }))
      );

      setUnreadCount(0);
    } catch (error) {
      console.error("Unable to mark all notifications as read:", error);
    }
  }

  // Delete notification
  async function deleteNotification(id) {
    try {
      await axios.delete(
        `${API_URL}/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const deleted = notifications.find(
        (item) => item._id === id
      );

      setNotifications((prev) =>
        prev.filter((item) => item._id !== id)
      );

      if (deleted && !deleted.isRead) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error("Unable to delete notification:", error);
    }
  }

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        connected,
        markAsRead,
        markAllAsRead,
        deleteNotification
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      "useNotifications must be used inside NotificationProvider"
    );
  }

  return context;
}
