
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Headset,
  Plus,
  X,
  MessageSquare,
  Clock,
  CheckCircle,
  AlertCircle,
  Send
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { API_URL as API_ROOT } from "../config/api.js";

const API_URL = `${API_ROOT}/tickets`;

const emptyForm = {
  subject: "",
  description: "",
  category: "Academic",
  priority: "Medium"
};

export default function HelpdeskPage() {
  const { user, token } = useAuth();
  const isAdmin = user?.role === "admin";

  const headers = {
    Authorization: `Bearer ${token}`
  };

  const [tickets, setTickets] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [edits, setEdits] = useState({});

  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch tickets
  async function fetchTickets() {
    try {
      const endpoint = isAdmin ? API_URL : `${API_URL}/my`;

      const response = await axios.get(endpoint, { headers });

      setTickets(response.data.tickets);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load support tickets."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (token) fetchTickets();
  }, [token, isAdmin]);

  // Create ticket
  async function handleCreateTicket(e) {
    e.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await axios.post(
        API_URL,
        form,
        { headers }
      );

      setTickets((prev) => [
        response.data.ticket,
        ...prev
      ]);

      setForm(emptyForm);
      setShowForm(false);
      setSuccess("Support ticket created successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to create support ticket."
      );
    } finally {
      setSaving(false);
    }
  }

  // Update ticket (Admin)
  async function handleUpdateTicket(ticket) {
    const values = edits[ticket._id] || {
      status: ticket.status,
      priority: ticket.priority,
      adminResponse: ticket.adminResponse || ""
    };

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await axios.put(
        `${API_URL}/${ticket._id}`,
        values,
        { headers }
      );

      setTickets((prev) =>
        prev.map((item) =>
          item._id === ticket._id
            ? response.data.ticket
            : item
        )
      );

      setSuccess("Ticket updated successfully!");

      setEdits((prev) => ({
        ...prev,
        [ticket._id]: {
          status: response.data.ticket.status,
          priority: response.data.ticket.priority,
          adminResponse: response.data.ticket.adminResponse
        }
      }));
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update ticket."
      );
    } finally {
      setSaving(false);
    }
  }

  function updateEdit(ticket, field, value) {
    setEdits((prev) => ({
      ...prev,
      [ticket._id]: {
        status: prev[ticket._id]?.status ?? ticket.status,
        priority: prev[ticket._id]?.priority ?? ticket.priority,
        adminResponse:
          prev[ticket._id]?.adminResponse ??
          ticket.adminResponse ??
          "",
        [field]: value
      }
    }));
  }

  const openCount = tickets.filter(
    (ticket) => ticket.status === "Open"
  ).length;

  const progressCount = tickets.filter(
    (ticket) => ticket.status === "In Progress"
  ).length;

  const resolvedCount = tickets.filter(
    (ticket) => ticket.status === "Resolved"
  ).length;

  function statusStyle(status) {
    if (status === "Resolved") {
      return "bg-emerald-50 text-emerald-700";
    }

    if (status === "In Progress") {
      return "bg-blue-50 text-blue-700";
    }

    return "bg-orange-50 text-orange-700";
  }

  function priorityStyle(priority) {
    if (priority === "High") {
      return "text-red-600";
    }

    if (priority === "Low") {
      return "text-emerald-600";
    }

    return "text-amber-600";
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7">

      {/* Heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-indigo-600">
            Student Support
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Helpdesk
          </h1>

          <p className="mt-2 text-slate-500">
            {isAdmin
              ? "Manage student issues and provide support."
              : "Raise a support request and track its progress."}
          </p>
        </div>

        {!isAdmin && (
          <button
            onClick={() => {
              setShowForm(true);
              setError("");
              setSuccess("");
            }}
            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Plus size={18} />
            Raise Ticket
          </button>
        )}
      </section>

      {/* Notifications */}
      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-600">
          {success}
        </div>
      )}

      {/* Student ticket form */}
      {showForm && !isAdmin && (
        <form
          onSubmit={handleCreateTicket}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              Create Support Ticket
            </h2>

            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            >
              <X size={20} />
            </button>
          </div>

          <input
            required
            value={form.subject}
            onChange={(e) =>
              setForm({ ...form, subject: e.target.value })
            }
            placeholder="Issue subject"
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
          />

          <textarea
            required
            rows={4}
            value={form.description}
            onChange={(e) =>
              setForm({ ...form, description: e.target.value })
            }
            placeholder="Describe your problem..."
            className="w-full rounded-xl border border-slate-200 p-4 text-sm"
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Category
              </label>

              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
              >
                <option value="Academic">Academic</option>
                <option value="Technical">Technical</option>
                <option value="Account">Account</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Priority
              </label>

              <select
                value={form.priority}
                onChange={(e) =>
                  setForm({ ...form, priority: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Send size={16} />
              {saving ? "Submitting..." : "Submit Ticket"}
            </button>

            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Ticket statistics */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <AlertCircle className="text-orange-500" size={23} />
          <p className="mt-3 text-sm text-slate-500">Open Tickets</p>
          <h2 className="mt-1 text-2xl font-bold">{openCount}</h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <Clock className="text-blue-600" size={23} />
          <p className="mt-3 text-sm text-slate-500">In Progress</p>
          <h2 className="mt-1 text-2xl font-bold">{progressCount}</h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <CheckCircle className="text-emerald-600" size={23} />
          <p className="mt-3 text-sm text-slate-500">Resolved Tickets</p>
          <h2 className="mt-1 text-2xl font-bold">{resolvedCount}</h2>
        </div>
      </section>

      {/* Ticket list */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            {isAdmin ? "All Support Tickets" : "My Support Tickets"}
          </h2>

          <span className="text-sm text-slate-500">
            {tickets.length} tickets
          </span>
        </div>

        {loading ? (
          <p className="py-10 text-center text-slate-500">
            Loading tickets...
          </p>
        ) : tickets.length > 0 ? (
          <div className="space-y-4">
            {tickets.map((ticket) => {
              const edit = edits[ticket._id] || {
                status: ticket.status,
                priority: ticket.priority,
                adminResponse: ticket.adminResponse || ""
              };

              return (
                <article
                  key={ticket._id}
                  className="rounded-2xl border border-slate-200 bg-white p-6"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row">
                    <div className="flex gap-3">
                      <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                        <Headset size={23} />
                      </div>

                      <div>
                        <h3 className="font-bold text-slate-900">
                          {ticket.subject}
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                          {isAdmin
                            ? `${ticket.student?.name || "Student"} • ${ticket.student?.email || ""}`
                            : ticket.category}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          {new Date(ticket.createdAt).toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>

                    <span className={`h-fit rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(ticket.status)}`}>
                      {ticket.status}
                    </span>
                  </div>

                  <p className="mt-5 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                    {ticket.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-3 text-xs">
                    <span className="rounded-lg bg-slate-100 px-3 py-2 text-slate-600">
                      {ticket.category}
                    </span>

                    <span className={`rounded-lg bg-slate-100 px-3 py-2 font-semibold ${priorityStyle(ticket.priority)}`}>
                      {ticket.priority} Priority
                    </span>
                  </div>

                  {ticket.adminResponse && (
                    <div className="mt-5 rounded-xl bg-indigo-50 p-4">
                      <p className="text-xs font-bold text-indigo-700">
                        Admin Response
                      </p>

                      <p className="mt-2 whitespace-pre-wrap text-sm text-indigo-900">
                        {ticket.adminResponse}
                      </p>
                    </div>
                  )}

                  {/* Admin controls */}
                  {isAdmin && (
                    <div className="mt-5 space-y-4 border-t border-slate-100 pt-5">
                      <h4 className="font-semibold text-slate-800">
                        Manage Ticket
                      </h4>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-2 block text-xs font-medium text-slate-600">
                            Status
                          </label>

                          <select
                            value={edit.status}
                            onChange={(e) =>
                              updateEdit(ticket, "status", e.target.value)
                            }
                            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
                          >
                            <option value="Open">Open</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                          </select>
                        </div>

                        <div>
                          <label className="mb-2 block text-xs font-medium text-slate-600">
                            Priority
                          </label>

                          <select
                            value={edit.priority}
                            onChange={(e) =>
                              updateEdit(ticket, "priority", e.target.value)
                            }
                            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
                          >
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                          </select>
                        </div>
                      </div>

                      <textarea
                        rows={3}
                        value={edit.adminResponse}
                        onChange={(e) =>
                          updateEdit(ticket, "adminResponse", e.target.value)
                        }
                        placeholder="Write a response for the student..."
                        className="w-full rounded-xl border border-slate-200 p-4 text-sm"
                      />

                      <button
                        onClick={() => handleUpdateTicket(ticket)}
                        disabled={saving}
                        className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                      >
                        <MessageSquare size={17} />
                        {saving ? "Saving..." : "Save Update"}
                      </button>
                    </div>
                  )}

                  {/* Student ticket status */}
                  {!isAdmin && ticket.resolvedAt && (
                    <p className="mt-4 text-xs text-emerald-600">
                      Resolved on: {new Date(
                        ticket.resolvedAt
                      ).toLocaleDateString("en-IN")}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 py-12 text-center">
            <Headset className="mx-auto text-slate-400" size={32} />

            <p className="mt-3 font-semibold text-slate-700">
              No support tickets found
            </p>

            <p className="mt-1 text-sm text-slate-500">
              {isAdmin
                ? "Student support requests will appear here."
                : "Raise your first ticket to get support."}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
