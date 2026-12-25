import { useAuth } from "../../context/AuthContext";
import {
  Search,
  Bell,
  Menu,
  ChevronDown
} from "lucide-react";

export default function Topbar({ onMenuClick }) {
    const { user } = useAuth();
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
        <button className="relative rounded-xl p-2 text-slate-500 hover:bg-slate-100">
          <Bell size={21} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
        </button>

        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700">
  {user?.name?.charAt(0).toUpperCase() || "S"}
</div>
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-slate-800">
  {user?.name || "Student"}
</p>
<p className="text-xs text-slate-500">
  {user?.email || "Student Account"}
</p>
          </div>

          <ChevronDown size={16} className="hidden text-slate-400 sm:block" />
        </div>
      </div>
    </header>
  );
}
