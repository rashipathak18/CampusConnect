
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  Users,
  CalendarDays,
  Headset,
  Settings,
  GraduationCap,
  LogOut,
  X,
FileCheck2
} from "lucide-react";

import { NavLink } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const menuItems = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/" },
  { label: "Notes Library", icon: BookOpen, path: "/notes" },
  { label: "Assignments", icon: ClipboardList, path: "/assignments" },
  { label: "Community", icon: Users, path: "/community" },
  { label: "Events", icon: CalendarDays, path: "/events" },
  { label: "Helpdesk", icon: Headset, path: "/helpdesk" },
  { label: "Submissions", icon: FileCheck2, path: "/submissions" },
];

export default function Sidebar({ isOpen, onClose }) {
    const navigate = useNavigate();
const { logout } = useAuth();

const handleLogout = () => {
  logout();
  onClose?.();
  navigate("/login");
};
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:translate-x-0 ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}>
        <div className="flex h-20 items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-600 p-2 text-white">
              <GraduationCap size={23} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                CampusConnect
              </h1>
              <p className="text-xs text-slate-500">Student Portal</p>
            </div>
          </div>

          <button onClick={onClose} className="text-slate-500 lg:hidden" aria-label="Close sidebar">
            <X size={21} />
          </button>
        </div>

        <div className="px-4 pt-6">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>

          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                      isActive
                        ? "bg-indigo-50 text-indigo-700"
                        : "text-slate-600 hover:bg-slate-50 hover:text-indigo-600"
                    }`
                  }
                >
                  <Icon size={19} />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto space-y-2 border-t border-slate-100 p-4">
          <NavLink
            to="/settings"
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-3 text-sm ${
                isActive ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"
              }`
            }
          >
            <Settings size={19} />
            Settings
          </NavLink>

<button
  onClick={handleLogout}
  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-red-500 hover:bg-red-50"
>
            <LogOut size={19} />
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}
