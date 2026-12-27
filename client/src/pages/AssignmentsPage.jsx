
import { useEffect, useState } from "react";
import axios from "axios";
import {
  ClipboardList,
  CalendarDays,
  Plus,
  Pencil,
  Trash2,
  X,
  Clock
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { API_URL as API_ROOT } from "../config/api.js";

const API_URL = `${API_ROOT}/assignments`;

export default function AssignmentsPage() {
  const { token, user } = useAuth();

  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    subject: "",
    dueDate: "",
    maxMarks: 100
  });

  const isAdmin = user?.role === "admin";

  const headers = {
    Authorization: `Bearer ${token}`
  };

  // Fetch assignments
  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        const response = await axios.get(API_URL, { headers });
        setAssignments(response.data.assignments);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load assignments."
        );
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchAssignments();
  }, [token]);

  function resetForm() {
    setForm({
      title: "",
      description: "",
      subject: "",
      dueDate: "",
      maxMarks: 100
    });

    setEditingId(null);
    setShowForm(false);
  }

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

  // Create or update assignment
  async function handleSubmit(e) {
    e.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    const payload = {
      ...form,
      maxMarks: Number(form.maxMarks)
    };

    try {
      if (editingId) {
        const response = await axios.put(
          `${API_URL}/${editingId}`,
          payload,
          { headers }
        );

        setAssignments((prev) =>
          prev.map((item) =>
            item._id === editingId
              ? response.data.assignment
              : item
          )
        );

        setSuccess("Assignment updated successfully!");
      } else {
        const response = await axios.post(
          API_URL,
          payload,
          { headers }
        );

        setAssignments((prev) => [
          ...prev,
          response.data.assignment
        ]);

        setSuccess("Assignment created successfully!");
      }

      resetForm();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save assignment."
      );
    } finally {
      setSaving(false);
    }
  }

  // Edit assignment
  function handleEdit(assignment) {
    setEditingId(assignment._id);

    setForm({
      title: assignment.title,
      description: assignment.description,
      subject: assignment.subject,
      dueDate: new Date(assignment.dueDate)
        .toISOString()
        .slice(0, 10),
      maxMarks: assignment.maxMarks
    });

    setShowForm(true);
    setError("");
    setSuccess("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Delete assignment
  async function handleDelete(assignment) {
    const confirmed = window.confirm(
      `Delete "${assignment.title}"?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await axios.delete(
        `${API_URL}/${assignment._id}`,
        { headers }
      );

      setAssignments((prev) =>
        prev.filter((item) => item._id !== assignment._id)
      );

      setSuccess("Assignment deleted successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete assignment."
      );
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7">

      {/* Heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-indigo-600">
            Academic Management
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Assignments
          </h1>

          <p className="mt-2 text-slate-500">
            Manage academic tasks and keep track of deadlines.
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={() => {
              resetForm();
              setShowForm(true);
              setError("");
              setSuccess("");
            }}
            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Plus size={18} />
            Create Assignment
          </button>
        )}
      </section>

      {/* Messages */}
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

      {/* Admin form */}
      {showForm && isAdmin && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              {editingId ? "Edit Assignment" : "Create Assignment"}
            </h2>

            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            >
              <X size={20} />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <input
              required
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Assignment title"
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
            />

            <input
              required
              name="subject"
              value={form.subject}
              onChange={handleChange}
              placeholder="Subject name"
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
            />

            <input
              required
              type="date"
              name="dueDate"
              min={new Date().toISOString().slice(0, 10)}
              value={form.dueDate}
              onChange={handleChange}
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
            />

            <input
              required
              type="number"
              min="1"
              name="maxMarks"
              value={form.maxMarks}
              onChange={handleChange}
              placeholder="Maximum marks"
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
            />
          </div>

          <textarea
            required
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Assignment instructions..."
            rows={4}
            className="w-full rounded-xl border border-slate-200 p-4 text-sm"
          />

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Save Changes"
                  : "Create Assignment"}
            </button>

            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Assignment statistics */}
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <ClipboardList className="text-indigo-600" size={23} />
          <p className="mt-3 text-sm text-slate-500">
            Total Assignments
          </p>
          <h2 className="mt-1 text-2xl font-bold">
            {assignments.length}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <CalendarDays className="text-purple-600" size={23} />
          <p className="mt-3 text-sm text-slate-500">
            Upcoming Deadlines
          </p>
          <h2 className="mt-1 text-2xl font-bold">
            {assignments.filter(
              (item) => new Date(item.dueDate) >= new Date()
            ).length}
          </h2>
        </div>
      </section>

      {/* Assignment list */}
      <section>
        <h2 className="mb-4 text-lg font-bold text-slate-900">
          Available Assignments
        </h2>

        {loading ? (
          <p className="py-10 text-center text-slate-500">
            Loading assignments...
          </p>
        ) : assignments.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {assignments.map((item) => (
              <div
                key={item._id}
                className="rounded-2xl border border-slate-200 bg-white p-6"
              >
                <div className="flex items-start justify-between">
                  <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                    <ClipboardList size={23} />
                  </div>

                  <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-600">
                    {item.subject}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-bold text-slate-800">
                  {item.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {item.description}
                </p>

                <div className="mt-4 flex flex-wrap justify-between gap-3 border-t border-slate-100 pt-4">
                  <p className="flex items-center gap-2 text-xs text-slate-500">
                    <Clock size={15} />
                    Due: {new Date(item.dueDate).toLocaleDateString("en-IN")}
                  </p>

                  <p className="text-xs font-semibold text-indigo-600">
                    {item.maxMarks} Marks
                  </p>
                </div>

                <p className="mt-2 text-xs text-slate-400">
                  Created by: {item.createdBy?.name || "Admin"}
                </p>

                {isAdmin && (
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <button
                      onClick={() => handleEdit(item)}
                      className="flex items-center justify-center gap-2 rounded-xl border border-indigo-200 py-2.5 text-sm font-semibold text-indigo-600 hover:bg-indigo-50"
                    >
                      <Pencil size={16} />
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(item)}
                      className="flex items-center justify-center gap-2 rounded-xl border border-red-200 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 py-12 text-center">
            <ClipboardList className="mx-auto text-slate-400" size={30} />

            <p className="mt-3 font-semibold text-slate-700">
              No assignments available
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Assignments will appear here when they are created.
            </p>
          </div>
        )}
      </section>

    </div>
  );
}
