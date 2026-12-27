
import { useEffect, useState } from "react";
import axios from "axios";
import {
  CalendarDays,
  MapPin,
  Users,
  Plus,
  Pencil,
  Trash2,
  X,
  Clock,
  Ticket
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { API_URL as API_ROOT } from "../config/api.js";

const API_URL = `${API_ROOT}/events`;

const categories = [
  "Technical",
  "Cultural",
  "Sports",
  "Workshop",
  "Other"
];

const emptyForm = {
  title: "",
  description: "",
  category: "Technical",
  venue: "",
  eventDate: "",
  registrationDeadline: "",
  capacity: 50
};

function toLocalInput(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const localDate = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  );

  return localDate.toISOString().slice(0, 16);
}

export default function EventsPage() {
  const { user, token } = useAuth();
  const isAdmin = user?.role === "admin";

  const headers = {
    Authorization: `Bearer ${token}`
  };

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch all events
  async function fetchEvents() {
    try {
      const response = await axios.get(API_URL, { headers });
      setEvents(response.data.events);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load events."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (token) fetchEvents();
  }, [token]);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  }

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

  // Create or update event
  async function handleSubmit(e) {
    e.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    const payload = {
      ...form,
      eventDate: new Date(form.eventDate).toISOString(),
      registrationDeadline: new Date(
        form.registrationDeadline
      ).toISOString(),
      capacity: Number(form.capacity)
    };

    try {
      if (editingId) {
        const response = await axios.put(
          `${API_URL}/${editingId}`,
          payload,
          { headers }
        );

        setSuccess("Event updated successfully!");
        setEvents((prev) =>
          prev.map((event) =>
            event._id === editingId
              ? response.data.event
              : event
          )
        );
      } else {
        const response = await axios.post(
          API_URL,
          payload,
          { headers }
        );

        setEvents((prev) => [
          ...prev,
          response.data.event
        ]);

        setSuccess("Event created successfully!");
      }

      resetForm();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save event."
      );
    } finally {
      setSaving(false);
    }
  }

  // Open edit form
  function handleEdit(event) {
    setEditingId(event._id);

    setForm({
      title: event.title,
      description: event.description,
      category: event.category,
      venue: event.venue,
      eventDate: toLocalInput(event.eventDate),
      registrationDeadline: toLocalInput(
        event.registrationDeadline
      ),
      capacity: event.capacity
    });

    setShowForm(true);
    setError("");
    setSuccess("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Delete event
  async function handleDelete(event) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${event.title}"?`
    );

    if (!confirmed) return;

    try {
      await axios.delete(`${API_URL}/${event._id}`, {
        headers
      });

      setEvents((prev) =>
        prev.filter((item) => item._id !== event._id)
      );

      setSuccess("Event deleted successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete event."
      );
    }
  }

  // Register for event
  async function handleRegister(event) {
    setError("");
    setSuccess("");

    try {
      const response = await axios.post(
        `${API_URL}/${event._id}/register`,
        {},
        { headers }
      );

      setEvents((prev) =>
        prev.map((item) =>
          item._id === event._id
            ? response.data.event
            : item
        )
      );

      setSuccess("Event registration successful!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to register for this event."
      );
    }
  }

  // Cancel registration
  async function handleCancel(event) {
    const confirmed = window.confirm(
      `Cancel your registration for "${event.title}"?`
    );

    if (!confirmed) return;

    try {
      await axios.delete(
        `${API_URL}/${event._id}/register`,
        { headers }
      );

      setEvents((prev) =>
        prev.map((item) =>
          item._id === event._id
            ? {
                ...item,
                registrations: item.registrations.filter(
                  (id) => id.toString() !== user.id.toString()
                )
              }
            : item
        )
      );

      setSuccess("Registration cancelled successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to cancel registration."
      );
    }
  }

  const registeredCount = events.filter((event) =>
    event.registrations.some(
      (id) => id.toString() === user?.id?.toString()
    )
  ).length;

  return (
    <div className="mx-auto max-w-7xl space-y-7">

      {/* Heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-indigo-600">
            Campus Activities
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Campus Events
          </h1>

          <p className="mt-2 text-slate-500">
            Explore events, discover opportunities and connect with your campus.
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
            Create Event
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

      {/* Create/Edit Form */}
      {showForm && isAdmin && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              {editingId ? "Edit Event" : "Create New Event"}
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
              placeholder="Event title"
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
            />

            <input
              required
              name="venue"
              value={form.venue}
              onChange={handleChange}
              placeholder="Event venue"
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
            />

            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <input
              required
              type="number"
              name="capacity"
              min={1}
              value={form.capacity}
              onChange={handleChange}
              placeholder="Maximum participants"
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
            />

            <div>
              <label className="mb-2 block text-xs font-medium text-slate-600">
                Event Date and Time
              </label>

              <input
                required
                type="datetime-local"
                name="eventDate"
                value={form.eventDate}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-medium text-slate-600">
                Registration Deadline
              </label>

              <input
                required
                type="datetime-local"
                name="registrationDeadline"
                value={form.registrationDeadline}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
              />
            </div>
          </div>

          <textarea
            required
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Describe the event..."
            rows={4}
            className="w-full rounded-xl border border-slate-200 p-4 text-sm"
          />

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Save Changes"
                  : "Create Event"}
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

      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <CalendarDays className="text-indigo-600" size={23} />
          <p className="mt-3 text-sm text-slate-500">
            Total Events
          </p>
          <h2 className="mt-1 text-2xl font-bold">
            {events.length}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <Ticket className="text-purple-600" size={23} />
          <p className="mt-3 text-sm text-slate-500">
            My Registrations
          </p>
          <h2 className="mt-1 text-2xl font-bold">
            {isAdmin ? "Admin Account" : registeredCount}
          </h2>
        </div>
      </section>

      {/* Event Cards */}
      <section>
        <h2 className="mb-4 text-lg font-bold text-slate-900">
          Upcoming Events
        </h2>

        {loading ? (
          <p className="py-10 text-center text-slate-500">
            Loading events...
          </p>
        ) : events.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2">
            {events.map((event) => {
              const isRegistered = event.registrations.some(
                (id) => id.toString() === user?.id?.toString()
              );

              const seatsLeft =
                event.capacity - event.registrations.length;

              const deadlinePassed =
                new Date(event.registrationDeadline) < new Date();

              const eventPassed =
                new Date(event.eventDate) <= new Date();

              const isFull = seatsLeft <= 0;

              return (
                <article
                  key={event._id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                      <CalendarDays size={24} />
                    </div>

                    <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-600">
                      {event.category}
                    </span>
                  </div>

                  <h3 className="mt-5 text-xl font-bold text-slate-900">
                    {event.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    {event.description}
                  </p>

                  <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
                    <p className="flex items-center gap-2 text-sm text-slate-600">
                      <MapPin size={17} className="text-indigo-500" />
                      {event.venue}
                    </p>

                    <p className="flex items-center gap-2 text-sm text-slate-600">
                      <CalendarDays size={17} className="text-indigo-500" />
                      {new Date(event.eventDate).toLocaleString("en-IN")}
                    </p>

                    <p className="flex items-center gap-2 text-sm text-slate-600">
                      <Clock size={17} className="text-indigo-500" />
                      Register by: {new Date(
                        event.registrationDeadline
                      ).toLocaleString("en-IN")}
                    </p>

                    <p className="flex items-center gap-2 text-sm text-slate-600">
                      <Users size={17} className="text-indigo-500" />
                      {event.registrations.length} / {event.capacity} registered
                    </p>
                  </div>

                  <div className="mt-5 border-t border-slate-100 pt-4">
                    {isAdmin ? (
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          onClick={() => handleEdit(event)}
                          className="flex items-center justify-center gap-2 rounded-xl border border-indigo-200 py-2.5 text-sm font-semibold text-indigo-600 hover:bg-indigo-50"
                        >
                          <Pencil size={16} />
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(event)}
                          className="flex items-center justify-center gap-2 rounded-xl border border-red-200 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                          Delete
                        </button>
                      </div>
                    ) : isRegistered ? (
                      <button
                        onClick={() => handleCancel(event)}
                        className="w-full rounded-xl border border-red-200 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"
                      >
                        Cancel Registration
                      </button>
                    ) : (
                      <button
                        onClick={() => handleRegister(event)}
                        disabled={deadlinePassed || eventPassed || isFull}
                        className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {eventPassed
                          ? "Event Ended"
                          : deadlinePassed
                            ? "Registration Closed"
                            : isFull
                              ? "All Seats Filled"
                              : "Register Now"}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 py-12 text-center">
            <CalendarDays className="mx-auto text-slate-400" size={32} />

            <p className="mt-3 font-semibold text-slate-700">
              No events available
            </p>

            <p className="mt-1 text-sm text-slate-500">
              New campus events will appear here.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
