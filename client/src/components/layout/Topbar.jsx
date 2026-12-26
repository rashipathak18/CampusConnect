
import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNotifications } from "../../context/NotificationContext";

import {
  Search,
  Bell,
  Menu,
  ChevronDown,
  Trash2,
  CheckCheck,
  X
} from "lucide-react";

export default function Topbar({ onMenuClick }) {
  const { user } = useAuth();

  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification
  } = useNotifications();

  const [showNotifications, setShowNotifications] = useState(false);

  function handleNotificationClick(notification) {
    if (!notification.isRead) {
      markAsRead(notification._id);
    }

    setShowNotifications(false);

    if (notification.link) {
      window.location.assign(notification.link);
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur md:px-8">

      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>

        <div className="hidden items-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 sm:flex">
          <Search size={18} className="text-slate-400" />

          <input
            type="text"
            placeholder="Search anything..."
            className="w-48 bg-transparent text-sm outline-none md:w-64"
          />
        </div>

        <h2 className="text-lg font-semibold text-slate-800 sm:hidden">
          CampusConnect
        </h2>
      </div>

      <div className="flex items-center gap-3 md:gap-5">

        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() =>
              setShowNotifications((prev) => !prev)
            }
            className="relative rounded-xl p-2 text-slate-500 hover:bg-slate-100"
            aria-label="Notifications"
          >
            <Bell size={21} />

            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {/* Notification Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 top-14 z-50 w-[320px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:w-[380px]">

              <div className="flex items-center justify-between border-b border-slate-100 p-4">
                <div>
                  <h3 className="font-bold text-slate-900">
                    Notifications
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    {unreadCount} unread notifications
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      title="Mark all as read"
                      className="rounded-lg p-2 text-indigo-600 hover:bg-indigo-50"
                    >
                      <CheckCheck size={18} />
                    </button>
                  )}

                  <button
                    onClick={() => setShowNotifications(false)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                    aria-label="Close notifications"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              <div className="max-h-[380px] overflow-y-auto">

                {notifications.length > 0 ? (
                  notifications.map((notification) => (
                    <div
                      key={notification._id}
                      className={`flex items-start gap-2 border-b border-slate-100 p-4 ${
                        notification.isRead
                          ? "bg-white"
                          : "bg-indigo-50/60"
                      }`}
                    >
                      <button
                        onClick={() =>
                          handleNotificationClick(notification)
                        }
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="flex items-center gap-2">
                          {!notification.isRead && (
                            <span className="h-2 w-2 shrink-0 rounded-full bg-indigo-600" />
                          )}

                          <p className="truncate text-sm font-semibold text-slate-800">
                            {notification.title}
                          </p>
                        </div>

                        <p className="mt-1 text-sm leading-5 text-slate-600">
                          {notification.message}
                        </p>

                        <p className="mt-2 text-xs text-slate-400">
                          {new Date(
                            notification.createdAt
                          ).toLocaleString("en-IN")}
                        </p>
                      </button>

                      <button
                        onClick={() =>
                          deleteNotification(notification._id)
                        }
                        title="Delete notification"
                        className="shrink-0 rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="px-5 py-12 text-center">
                    <Bell
                      size={30}
                      className="mx-auto text-slate-300"
                    />

                    <p className="mt-3 font-semibold text-slate-700">
                      No notifications yet
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      You're all caught up!
                    </p>
                  </div>
                )}

              </div>
            </div>
          )}
        </div>

        {/* User Profile */}
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700">
            {user?.name?.charAt(0).toUpperCase() || "S"}
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-slate-800">
              {user?.name || "Student"}
            </p>

            <p className="text-xs text-slate-500">
              {user?.email || "Student Account"}
            </p>
          </div>

          <ChevronDown
            size={16}
            className="hidden text-slate-400 sm:block"
          />
        </div>

      </div>
    </header>
  );
}
