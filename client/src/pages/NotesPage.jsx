
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  BookOpen,
  Search,
  Upload,
  Download,
  FileText,
  Plus,
  X
} from "lucide-react";

const API_URL = "http://localhost:5000/api/notes";
const SERVER_URL = "http://localhost:5000";

export default function NotesPage() {
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Notes");
  const [file, setFile] = useState(null);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch notes from MongoDB
  useEffect(() => {
    const fetchNotes = async () => {
      try {
        const response = await axios.get(API_URL);
        setNotes(response.data.notes);
      } catch (err) {
        setError("Unable to load notes. Please check your backend server.");
      } finally {
        setLoading(false);
      }
    };

    fetchNotes();
  }, []);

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

  // Upload notes to backend
  async function handleUpload(e) {
    e.preventDefault();

    if (!file) {
      setError("Please select a file.");
      return;
    }

    setUploading(true);
    setError("");
    setSuccess("");

    const formData = new FormData();

    formData.append("title", title);
    formData.append("subject", subject);
    formData.append("category", selectedCategory);
    formData.append("file", file);

    try {
      const response = await axios.post(API_URL, formData);

      setNotes((prev) => [response.data.note, ...prev]);

      setTitle("");
      setSubject("");
      setSelectedCategory("Notes");
      setFile(null);
      e.target.reset();

      setShowForm(false);
      setSuccess("Notes uploaded successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message || "Notes upload failed. Please try again."
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7">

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

        <button
          onClick={() => {
            setShowForm(!showForm);
            setError("");
            setSuccess("");
          }}
          className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          {showForm ? <X size={18} /> : <Plus size={18} />}
          {showForm ? "Close Form" : "Upload Notes"}
        </button>
      </section>

      {error && (
        <p className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
          {error}
        </p>
      )}

      {success && (
        <p className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-600">
          {success}
        </p>
      )}

      {showForm && (
        <form
          onSubmit={handleUpload}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
        >
          <h2 className="text-lg font-bold text-slate-900">
            Upload Study Material
          </h2>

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

            <input
              required
              type="file"
              accept=".pdf,.doc,.docx,.ppt,.pptx"
              onChange={(e) => setFile(e.target.files[0])}
              className="rounded-xl border border-slate-200 p-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={uploading}
            className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {uploading ? "Uploading..." : "Upload Material"}
          </button>
        </form>
      )}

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
          <p className="mt-3 text-sm text-slate-500">Uploaded Resources</p>
          <h2 className="mt-1 text-2xl font-bold">{notes.length}</h2>
        </div>
      </section>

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

                <a
                  href={`${SERVER_URL}${note.fileUrl}`}
                  download={note.fileName}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  <Download size={17} />
                  Download
                </a>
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
    </div>
  );
}
