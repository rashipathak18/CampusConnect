
import {
  BookOpen,
  ClipboardCheck,
  Users,
  CalendarDays,
  ArrowUpRight,
  Clock,
  FileText,
  Bell,
  Plus
} from "lucide-react";

const stats = [
  {
    title: "Study Resources",
    value: "24",
    change: "+4 this week",
    icon: BookOpen,
    color: "bg-blue-50 text-blue-600"
  },
  {
    title: "Assignments",
    value: "08",
    change: "3 pending",
    icon: ClipboardCheck,
    color: "bg-purple-50 text-purple-600"
  },
  {
    title: "Community Posts",
    value: "16",
    change: "+6 this week",
    icon: Users,
    color: "bg-emerald-50 text-emerald-600"
  },
  {
    title: "Upcoming Events",
    value: "05",
    change: "Next event in 2 days",
    icon: CalendarDays,
    color: "bg-orange-50 text-orange-600"
  }
];

const assignments = [
  { subject: "Data Structures", title: "Binary Tree Implementation", date: "26 Dec 2026", status: "Pending" },
  { subject: "Operating Systems", title: "Process Synchronization", date: "28 Dec 2026", status: "In Progress" },
  { subject: "Database Management", title: "MongoDB Practical", date: "30 Dec 2026", status: "Pending" }
];

const activities = [
  { icon: BookOpen, title: "New study material uploaded", detail: "Data Structures · Unit 4", time: "2 hours ago" },
  { icon: Users, title: "New discussion in community", detail: "Operating Systems Doubts", time: "5 hours ago" },
  { icon: CalendarDays, title: "New campus event announced", detail: "Annual Tech Fest", time: "Yesterday" }
];

export default function Dashboard() {
  return (
    <div className="mx-auto max-w-7xl space-y-8">

      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-indigo-600">
            Thursday, 25 December 2026
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            Welcome back, Student! 👋
          </h1>
          <p className="mt-2 text-slate-500">
            Here's what's happening on your campus today.
          </p>
        </div>

        <button className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700">
          <Plus size={18} />
          Explore Resources
        </button>
      </section>

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div key={stat.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className={`rounded-xl p-3 ${stat.color}`}>
                  <Icon size={22} />
                </div>
                <ArrowUpRight size={18} className="text-slate-400" />
              </div>

              <p className="mt-5 text-sm text-slate-500">
                {stat.title}
              </p>
              <h2 className="mt-1 text-3xl font-bold text-slate-900">
                {stat.value}
              </h2>
              <p className="mt-2 text-xs font-medium text-emerald-600">
                {stat.change}
              </p>
            </div>
          );
        })}
      </section>

      <section className="grid gap-6 xl:grid-cols-3">

        <div className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-2">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Upcoming Assignments
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Keep track of your academic deadlines.
              </p>
            </div>
            <button className="text-sm font-semibold text-indigo-600">
              View all
            </button>
          </div>

          <div className="space-y-4">
            {assignments.map((item) => (
              <div key={item.title} className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                    <FileText size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {item.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {item.subject}
                    </p>
                    <p className="mt-2 flex items-center gap-1 text-xs text-slate-400">
                      <Clock size={13} /> Due: {item.date}
                    </p>
                  </div>
                </div>

                <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                  item.status === "Pending"
                    ? "bg-orange-50 text-orange-600"
                    : "bg-blue-50 text-blue-600"
                }`}>
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-6 flex items-center gap-2">
            <Bell size={19} className="text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900">
              Recent Activity
            </h2>
          </div>

          <div className="space-y-6">
            {activities.map((activity) => {
              const Icon = activity.icon;

              return (
                <div key={activity.title} className="flex gap-3">
                  <div className="h-fit rounded-lg bg-indigo-50 p-2 text-indigo-600">
                    <Icon size={17} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {activity.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {activity.detail}
                    </p>
                    <p className="mt-2 text-xs text-slate-400">
                      {activity.time}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </section>

      <section className="rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-7 text-white">
        <h2 className="text-xl font-bold">
          Stay connected with your campus!
        </h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-indigo-100">
          Discover learning resources, connect with fellow students
          and never miss an important campus update.
        </p>
        <button className="mt-5 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-50">
          Explore CampusConnect
        </button>
      </section>

    </div>
  );
}
