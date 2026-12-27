
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Users,
  BookOpen,
  ClipboardList,
  FileCheck2,
  CalendarDays,
  Headset,
  MessageCircle,
  Clock,
  CheckCircle,
  AlertCircle
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { API_URL as API_ROOT } from "../config/api.js";
const API_URL = `${API_ROOT}/dashboard/stats`;

export default function AdminDashboard() {
  const { token, user } = useAuth();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get(API_URL, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        setStats(response.data.stats);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load dashboard statistics."
        );
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchStats();
  }, [token]);

  const cards = stats
    ? [
        {
          title: "Total Students",
          value: stats.totalStudents,
          icon: Users,
          color: "bg-indigo-50 text-indigo-600"
        },
        {
          title: "Study Materials",
          value: stats.totalNotes,
          icon: BookOpen,
          color: "bg-purple-50 text-purple-600"
        },
        {
          title: "Assignments",
          value: stats.totalAssignments,
          icon: ClipboardList,
          color: "bg-blue-50 text-blue-600"
        },
        {
          title: "Total Submissions",
          value: stats.totalSubmissions,
          icon: FileCheck2,
          color: "bg-emerald-50 text-emerald-600"
        },
        {
          title: "Upcoming Events",
          value: stats.upcomingEvents,
          icon: CalendarDays,
          color: "bg-pink-50 text-pink-600"
        },
        {
          title: "Community Posts",
          value: stats.totalPosts,
          icon: MessageCircle,
          color: "bg-orange-50 text-orange-600"
        },
        {
          title: "Total Support Tickets",
          value: stats.totalTickets,
          icon: Headset,
          color: "bg-cyan-50 text-cyan-600"
        },
        {
          title: "Pending Submissions",
          value: stats.pendingSubmissions,
          icon: Clock,
          color: "bg-amber-50 text-amber-600"
        }
      ]
    : [];

  if (loading) {
    return (
      <div className="py-16 text-center text-slate-500">
        Loading admin dashboard...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8">

      {/* Heading */}
      <section>
        <p className="text-sm font-medium text-indigo-600">
          CampusConnect Administration
        </p>

        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          Admin Dashboard
        </h1>

        <p className="mt-2 text-slate-500">
          Welcome back, {user?.name || "Admin"}!
          Here's your platform overview.
        </p>
      </section>

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {stats && (
        <>
          {/* Main statistics */}
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Platform Overview
              </h2>

              <span className="text-xs text-slate-400">
                Live database statistics
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {cards.map((card) => {
                const Icon = card.icon;

                return (
                  <div
                    key={card.title}
                    className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.color}`}>
                      <Icon size={22} />
                    </div>

                    <p className="mt-4 text-sm text-slate-500">
                      {card.title}
                    </p>

                    <h3 className="mt-1 text-2xl font-bold text-slate-900">
                      {card.value}
                    </h3>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Support overview */}
          <section>
            <h2 className="mb-4 text-lg font-bold text-slate-900">
              Helpdesk Overview
            </h2>

            <div className="grid gap-4 sm:grid-cols-3">

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <AlertCircle className="text-orange-500" size={24} />

                <p className="mt-3 text-sm text-slate-500">
                  Open Tickets
                </p>

                <h3 className="mt-1 text-2xl font-bold text-slate-900">
                  {stats.openTickets}
                </h3>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <Clock className="text-blue-600" size={24} />

                <p className="mt-3 text-sm text-slate-500">
                  In Progress
                </p>

                <h3 className="mt-1 text-2xl font-bold text-slate-900">
                  {stats.inProgressTickets}
                </h3>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <CheckCircle className="text-emerald-600" size={24} />

                <p className="mt-3 text-sm text-slate-500">
                  Resolved Tickets
                </p>

                <h3 className="mt-1 text-2xl font-bold text-slate-900">
                  {stats.resolvedTickets}
                </h3>
              </div>
            </div>
          </section>

          {/* Submission overview */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-bold text-slate-900">
              Submission Progress
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Overview of student assignment submissions.
            </p>

            <div className="mt-5 flex items-center justify-between text-sm">
              <span className="text-slate-600">
                Graded Submissions
              </span>

              <span className="font-bold text-slate-900">
                {stats.totalSubmissions - stats.pendingSubmissions}
                / {stats.totalSubmissions}
              </span>
            </div>

            <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all"
                style={{
                  width: `${
                    stats.totalSubmissions > 0
                      ? ((stats.totalSubmissions - stats.pendingSubmissions) /
                          stats.totalSubmissions) * 100
                      : 0
                  }%`
                }}
              />
            </div>

            <p className="mt-3 text-xs text-slate-400">
              {stats.pendingSubmissions} submissions awaiting grading.
            </p>
          </section>
        </>
      )}
    </div>
  );
}
