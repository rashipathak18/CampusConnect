
import { useEffect, useMemo, useState } from "react";
import axios from "axios";

import {
  BookOpen,
  Search,
  Upload,
  Download,
  FileText,
  Plus,
  X,
  Pencil,
  Trash2,
  Eye
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { API_URL as API_ROOT } from "../config/api.js";

const API_URL = `${API_ROOT}/notes`;

const supportedExtensions = [
  ".pdf",
  ".doc",
  ".docx",
  ".ppt",
  ".pptx"
];

export default function NotesPage() {
  const { token, user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [editingNote, setEditingNote] = useState(null);

  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Notes");
  const [file, setFile] = useState(null);
  const [fileInputKey, setFileInputKey] = useState(0);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [previewingId, setPreviewingId] = useState(null);

  const [previewUrl, setPreviewUrl] = useState("");
  const [previewTitle, setPreviewTitle] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getAuthConfig = () => ({
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  // Fetch notes
  useEffect(() => {
    let active = true;

    async function fetchNotes() {
      if (!token) {
        setLoading(false);
        setError("Please login to access study materials.");
        return;
      }

      try {
        const response = await axios.get(
          API_URL,
          getAuthConfig()
        );

        if (active) {
          setNotes(response.data.notes);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
            "Unable to load notes."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    setLoading(true);
    fetchNotes();

    return () => {
      active = false;
    };
  }, [token]);

  // Search and category filtering
  const filteredNotes = useMemo(() => {
    return notes.filter((note) => {
      const matchesSearch =
        note.title.toLowerCase().includes(search.toLowerCase()) ||
        note.subject.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "All" || note.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [notes, search, category]);

  function getExtension(fileName) {
    return fileName
      ?.slice(fileName.lastIndexOf("."))
      .toLowerCase();
  }

  function isPreviewSupported(fileName) {
    return supportedExtensions.includes(getExtension(fileName));
  }

  // Reset form
  function resetForm() {
    setTitle("");
    setSubject("");
    setSelectedCategory("Notes");
    setFile(null);
    setEditingNote(null);
    setFileInputKey((prev) => prev + 1);
    setShowForm(false);
  }

  // Open upload form
  function openUploadForm() {
    if (!isAdmin) return;

    resetForm();
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  // Edit note
  function handleEdit(note) {
    if (!isAdmin) return;

    setEditingNote(note);
    setTitle(note.title);
    setSubject(note.subject);
    setSelectedCategory(note.category);
    setFile(null);

    setError("");
    setSuccess("");
    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  // Upload or update note
  async function handleSubmit(e) {
    e.preventDefault();

    if (!isAdmin) {
      setError("Only admins can manage study materials.");
      return;
    }

    if (!title.trim() || !subject.trim()) {
      setError("Please enter title and subject.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (editingNote) {
        const response = await axios.put(
          `${API_URL}/${editingNote._id}`,
          {
            title: title.trim(),
            subject: subject.trim(),
            category: selectedCategory
          },
          getAuthConfig()
        );

        setNotes((prev) =>
          prev.map((note) =>
            note._id === editingNote._id
              ? response.data.note
              : note
          )
        );

        setSuccess("Note updated successfully!");
      } else {
        if (!file) {
          setError("Please select a file.");
          return;
        }

        const formData = new FormData();

        formData.append("title", title);
        formData.append("subject", subject);
        formData.append("category", selectedCategory);
        formData.append("file", file);

        const response = await axios.post(
          API_URL,
          formData,
          getAuthConfig()
        );

        setNotes((prev) => [
          response.data.note,
          ...prev
        ]);

        setSuccess("Note uploaded successfully!");
      }

      resetForm();

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Something went wrong. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  // Delete note
  async function handleDelete(note) {
    if (!isAdmin) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete "${note.title}"?`
    );

    if (!confirmed) return;

    setDeletingId(note._id);
    setError("");
    setSuccess("");

    try {
      await axios.delete(
        `${API_URL}/${note._id}`,
        getAuthConfig()
      );

      setNotes((prev) =>
        prev.filter((item) => item._id !== note._id)
      );

      setSuccess("Note deleted successfully!");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete note."
      );
    } finally {
      setDeletingId(null);
    }
  }

  // Secure download
  async function handleDownload(note) {
    setDownloadingId(note._id);
    setError("");

    try {
      const response = await axios.get(
        `${API_URL}/${note._id}/download`,
        {
          ...getAuthConfig(),
          responseType: "blob"
        }
      );

      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = note.fileName || "study-material";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 1000);

    } catch (err) {
      setError("Unable to download note. Please try again.");
    } finally {
      setDownloadingId(null);
    }
  }

  // Secure preview of all supported formats
  async function handlePreview(note) {
    if (!isPreviewSupported(note.fileName)) {
      setError("This document format is not supported.");
      return;
    }

    setPreviewingId(note._id);
    setError("");

    try {
      const response = await axios.get(
        `${API_URL}/${note._id}/preview`,
        {
          ...getAuthConfig(),
          responseType: "blob"
        }
      );

      const pdfBlob = new Blob(
        [response.data],
        { type: "application/pdf" }
      );

      const url = window.URL.createObjectURL(pdfBlob);

      setPreviewUrl(url);
      setPreviewTitle(note.title);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to preview document. Please try downloading it."
      );
    } finally {
      setPreviewingId(null);
    }
  }

  // Release preview URL when modal closes or another file opens
  useEffect(() => {
    return () => {
      if (previewUrl) {
        window.URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function closePreview() {
    setPreviewUrl("");
    setPreviewTitle("");
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7">

      {/* Page heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-indigo-600">
            Academic Resources
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Notes Library
          </h1>

          <p className="mt-2 text-slate-500">
            Discover, organize and share your study materials.
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={openUploadForm}
            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Plus size={18} />
            Upload Notes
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

      {/* Upload form */}
      {showForm && isAdmin && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              {editingNote
                ? "Edit Study Material"
                : "Upload Study Material"}
            </h2>

            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              aria-label="Close form"
            >
              <X size={20} />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Notes title"
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            />

            <input
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject name"
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            />

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm"
            >
              <option value="Notes">Notes</option>
              <option value="Assignments">Assignments</option>
              <option value="Practical">Practical</option>
            </select>

            {!editingNote && (
              <input
                key={fileInputKey}
                required
                type="file"
                accept=".pdf,.doc,.docx,.ppt,.pptx"
                onChange={(e) =>
                  setFile(e.target.files?.[0] || null)
                }
                className="rounded-xl border border-slate-200 p-2 text-sm"
              />
            )}
          </div>

          {editingNote && (
            <p className="text-xs text-slate-500">
              Editing updates note details. The existing uploaded file will remain unchanged.
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : editingNote
                  ? "Save Changes"
                  : "Upload Material"}
            </button>

            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <BookOpen className="text-indigo-600" size={23} />
          <p className="mt-3 text-sm text-slate-500">Total Resources</p>
          <h2 className="mt-1 text-2xl font-bold">{notes.length}</h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <FileText className="text-purple-600" size={23} />
          <p className="mt-3 text-sm text-slate-500">Notes</p>
          <h2 className="mt-1 text-2xl font-bold">
            {notes.filter((n) => n.category === "Notes").length}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <Upload className="text-emerald-600" size={23} />
          <p className="mt-3 text-sm text-slate-500">Stored Resources</p>
          <h2 className="mt-1 text-2xl font-bold">{notes.length}</h2>
        </div>
      </section>

      {/* Search and filter */}
      <section className="flex flex-col gap-3 sm:flex-row">
        <div className="flex flex-1 items-center gap-3 rounded-xl border border-slate-200 bg-white px-4">
          <Search size={19} className="text-slate-400" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title or subject..."
            className="w-full py-3 text-sm outline-none"
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
        >
          <option value="All">All Categories</option>
          <option value="Notes">Notes</option>
          <option value="Assignments">Assignments</option>
          <option value="Practical">Practical</option>
        </select>
      </section>

      {/* Notes list */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            Available Resources
          </h2>

          <p className="text-sm text-slate-500">
            {filteredNotes.length} resources found
          </p>
        </div>

        {loading ? (
          <p className="py-10 text-center text-slate-500">
            Loading resources...
          </p>
        ) : filteredNotes.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredNotes.map((note) => (
              <div
                key={note._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-start justify-between">
                  <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                    <FileText size={23} />
                  </div>

                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
                    {note.category}
                  </span>
                </div>

                <h3 className="mt-5 font-bold text-slate-800">
                  {note.title}
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  {note.subject}
                </p>

                <p className="mt-1 truncate text-xs text-slate-400">
                  {note.fileName}
                </p>

                {/* Preview document */}
                {isPreviewSupported(note.fileName) && (
                  <button
                    type="button"
                    onClick={() => handlePreview(note)}
                    disabled={previewingId === note._id}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-200 py-3 text-sm font-semibold text-indigo-600 hover:bg-indigo-50 disabled:opacity-50"
                  >
                    <Eye size={17} />

                    {previewingId === note._id
                      ? "Preparing Preview..."
                      : "View Document"}
                  </button>
                )}

                {/* Download */}
                <button
                  type="button"
                  onClick={() => handleDownload(note)}
                  disabled={downloadingId === note._id}
                  className={`${isPreviewSupported(note.fileName) ? "mt-2" : "mt-5"} flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50`}
                >
                  <Download size={17} />
                  {downloadingId === note._id
                    ? "Downloading..."
                    : "Download"}
                </button>

                {/* Admin controls */}
                {isAdmin && (
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <button
                      onClick={() => handleEdit(note)}
                      className="flex items-center justify-center gap-2 rounded-xl border border-indigo-200 py-2.5 text-sm font-semibold text-indigo-600 hover:bg-indigo-50"
                    >
                      <Pencil size={16} />
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(note)}
                      disabled={deletingId === note._id}
                      className="flex items-center justify-center gap-2 rounded-xl border border-red-200 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 size={16} />
                      {deletingId === note._id
                        ? "Deleting..."
                        : "Delete"}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 py-12 text-center">
            <Search className="mx-auto text-slate-400" size={30} />

            <p className="mt-3 font-semibold text-slate-700">
              No resources found
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Upload a resource or try another search.
            </p>
          </div>
        )}
      </section>

      {/* Document preview modal */}
      {previewUrl && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-3 sm:p-6">
          <div className="flex h-[92vh] w-full max-w-7xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

            <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-6">
              <div className="min-w-0">
                <h2 className="truncate font-bold text-slate-900">
                  {previewTitle}
                </h2>
                <p className="text-xs text-slate-500">
                  Document Preview
                </p>
              </div>

              <button
                onClick={closePreview}
                className="shrink-0 rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close preview"
              >
                <X size={22} />
              </button>
            </div>

            <div className="min-h-0 flex-1 bg-slate-100 p-2 sm:p-4">
              <iframe
                src={previewUrl}
                title="CampusConnect Document Preview"
                className="h-full w-full rounded-lg bg-white"
              />
            </div>

            <div className="flex justify-end border-t border-slate-200 p-3">
              <button
                onClick={closePreview}
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
