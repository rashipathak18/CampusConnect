
import {
  BookOpen,
  ClipboardList,
  Users,
  CalendarDays,
  Headset,
  Settings,
  Construction
} from "lucide-react";

const modules = {
  notes: {
    title: "Notes Library",
    description: "Explore and share academic study materials.",
    icon: BookOpen
  },
  assignments: {
    title: "Assignments",
    description: "Manage your academic assignments and deadlines.",
    icon: ClipboardList
  },
  community: {
    title: "Student Community",
    description: "Connect, discuss and learn with fellow students.",
    icon: Users
  },
  events: {
    title: "Campus Events",
    description: "Discover upcoming events and activities.",
    icon: CalendarDays
  },
  helpdesk: {
    title: "Student Helpdesk",
    description: "Raise requests and track their progress.",
    icon: Headset
  },
  settings: {
    title: "Settings",
    description: "Manage your account preferences.",
    icon: Settings
  }
};

export default function ModulePage({ module }) {
  const data = modules[module];

  if (!data) return <p>Page not found.</p>;

  const Icon = data.icon;

  return (
    <div className="mx-auto max-w-7xl">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 md:p-12">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <Icon size={30} />
        </div>

        <h1 className="mt-6 text-3xl font-bold text-slate-900">
          {data.title}
        </h1>

        <p className="mt-3 max-w-xl text-slate-500">
          {data.description}
        </p>

        <div className="mt-8 rounded-xl bg-slate-50 p-6">
          <Construction size={25} className="text-indigo-600" />

          <h2 className="mt-3 font-semibold text-slate-800">
            Module development in progress
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            This section will include its complete functionality
            as we develop the CampusConnect platform.
          </p>
        </div>
      </div>
    </div>
  );
}
