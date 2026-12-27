
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Upload,
  FileText,
  Download,
  CalendarDays,
  Award,
  CheckCircle,
  ClipboardList
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  API_URL as API_ROOT,
  API_BASE_URL
} from "../config/api.js";
const API_URL = API_ROOT;
const SERVER_URL = API_BASE_URL;

export default function SubmissionPage() {
  const { token, user } = useAuth();
  const isAdmin = user?.role === "admin";

  const headers = {
    Authorization: `Bearer ${token}`
  };

  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [selectedAssignment, setSelectedAssignment] = useState("");
  const [file, setFile] = useState(null);

  const [grades, setGrades] = useState({});
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [gradingId, setGradingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [downloadingId, setDownloadingId] = useState(null);

  // Load assignments and student submissions
  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await axios.get(
          `${API_URL}/assignments`,
          { headers }
        );

        setAssignments(response.data.assignments);

        if (response.data.assignments.length > 0) {
          setSelectedAssignment(response.data.assignments[0]._id);
        }

        if (!isAdmin) {
          const submissionResponse = await axios.get(
            `${API_URL}/submissions/my`,
            { headers }
          );

          setSubmissions(submissionResponse.data.submissions);
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load submission details."
        );
      } finally {
        setLoading(false);
      }
    };

    if (token) loadData();
  }, [token, isAdmin]);

  // Load submissions for selected assignment (Admin)
  useEffect(() => {
    if (!isAdmin || !selectedAssignment) return;

    const loadAdminSubmissions = async () => {
      try {
        const response = await axios.get(
          `${API_URL}/submissions/assignment/${selectedAssignment}`,
          { headers }
        );

        setSubmissions(response.data.submissions);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load student submissions."
        );
      }
    };

    loadAdminSubmissions();
  }, [selectedAssignment, isAdmin, token]);

  // Student uploads or resubmits
  async function handleSubmit(e) {
    e.preventDefault();

    if (!selectedAssignment || !file) {
      setError("Please select an assignment and a file.");
      return;
    }

    setUploading(true);
    setError("");
    setSuccess("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await axios.post(
        `${API_URL}/submissions/${selectedAssignment}`,
        formData,
        { headers }
      );

      setSuccess(response.data.message);
      setFile(null);

      const updated = await axios.get(
        `${API_URL}/submissions/my`,
        { headers }
      );

      setSubmissions(updated.data.submissions);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Submission failed. Please try again."
      );
    } finally {
      setUploading(false);
    }
  }

  // Admin updates marks and feedback
  async function handleGrade(submission) {
    const grade = grades[submission._id] || {
      marksAwarded: submission.marksAwarded ?? "",
      feedback: submission.feedback || ""
    };

    if (
      grade.marksAwarded === "" ||
      grade.marksAwarded === undefined
    ) {
      setError("Please enter marks before grading.");
      return;
    }

    setGradingId(submission._id);
    setError("");
    setSuccess("");

    try {
      const response = await axios.patch(
        `${API_URL}/submissions/${submission._id}/grade`,
        {
          marksAwarded: Number(grade.marksAwarded),
          feedback: grade.feedback || ""
        },
        { headers }
      );

      setSubmissions((prev) =>
        prev.map((item) =>
          item._id === submission._id
            ? response.data.submission
            : item
        )
      );

      setSuccess("Submission graded successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to grade submission."
      );
    } finally {
      setGradingId(null);
    }
  }

async function handleDownload(submission) {
  setDownloadingId(submission._id);
  setError("");

  try {
    const response = await axios.get(
      `${API_URL}/submissions/${submission._id}/download`,
      {
        headers,
        responseType: "blob"
      }
    );

    const blob = new Blob([response.data]);
    const downloadUrl = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = submission.fileName || "submission-file";

    document.body.appendChild(link);
    link.click();
    link.remove();

    window.URL.revokeObjectURL(downloadUrl);

  } catch (err) {
    setError("Unable to download the submission file. Please try again.");
  } finally {
    setDownloadingId(null);
  }
}

  const selectedAssignmentData = assignments.find(
    (item) => item._id === selectedAssignment
  );

  const deadlinePassed =
    selectedAssignmentData &&
    new Date(selectedAssignmentData.dueDate) < new Date();

  return (
    <div className="mx-auto max-w-7xl space-y-7">

      <section>
        <p className="text-sm font-medium text-indigo-600">
          Academic Management
        </p>

        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          Assignment Submissions
        </h1>

        <p className="mt-2 text-slate-500">
          {isAdmin
            ? "Review student submissions and provide grades."
            : "Submit your assignments and track your results."}
        </p>
      </section>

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

      {loading ? (
        <p className="py-12 text-center text-slate-500">
          Loading submission details...
        </p>
      ) : assignments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 py-12 text-center">
          <ClipboardList className="mx-auto text-slate-400" size={32} />
          <p className="mt-3 font-semibold text-slate-700">
            No assignments available
          </p>
        </div>
      ) : (
        <>
          {/* Assignment selection */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <label className="mb-3 block text-sm font-semibold text-slate-700">
              Select Assignment
            </label>

            <select
              value={selectedAssignment}
              onChange={(e) => {
                setSelectedAssignment(e.target.value);
                setError("");
                setSuccess("");
              }}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            >
              {assignments.map((assignment) => (
                <option key={assignment._id} value={assignment._id}>
                  {assignment.title} — {assignment.subject}
                </option>
              ))}
            </select>

            {selectedAssignmentData && (
              <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500">
                <span className="flex items-center gap-2">
                  <CalendarDays size={15} />
                  Due: {new Date(
                    selectedAssignmentData.dueDate
                  ).toLocaleDateString("en-IN")}
                </span>

                <span className="flex items-center gap-2">
                  <Award size={15} />
                  Maximum Marks: {selectedAssignmentData.maxMarks}
                </span>
              </div>
            )}
          </section>

          {/* Student upload section */}
          {!isAdmin && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                  <Upload size={22} />
                </div>

                <div>
                  <h2 className="font-bold text-slate-900">
                    Submit Your Assignment
                  </h2>
                  <p className="text-sm text-slate-500">
                    Upload your completed assignment.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">

                <input
                  required
                  type="file"
                  accept=".pdf,.doc,.docx,.ppt,.pptx"
                  onChange={(e) =>
                    setFile(e.target.files?.[0] || null)
                  }
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm"
                />

                <p className="text-xs text-slate-400">
                  Accepted formats: PDF, DOC, DOCX, PPT and PPTX.
                  Maximum size: 10 MB.
                </p>

                {deadlinePassed && (
                  <p className="text-sm text-red-600">
                    The deadline for this assignment has passed.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={uploading || deadlinePassed}
                  className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  <Upload size={17} />
                  {uploading ? "Submitting..." : "Submit Assignment"}
                </button>

                <p className="text-xs text-slate-400">
                  Submitting again will replace your previous submission.
                </p>
              </form>
            </section>
          )}

          {/* Student submission history */}
          {!isAdmin && (
            <section>
              <h2 className="mb-4 text-lg font-bold text-slate-900">
                My Submissions
              </h2>

              {submissions.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-slate-300 py-10 text-center text-sm text-slate-500">
                  You have not submitted any assignments yet.
                </p>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {submissions.map((submission) => (
                    <div
                      key={submission._id}
                      className="rounded-2xl border border-slate-200 bg-white p-5"
                    >
                      <div className="flex items-center justify-between">
                        <FileText size={24} className="text-indigo-600" />

                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          submission.status === "graded"
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-orange-50 text-orange-600"
                        }`}>
                          {submission.status === "graded"
                            ? "Graded"
                            : "Submitted"}
                        </span>
                      </div>

                      <h3 className="mt-4 font-bold text-slate-800">
                        {submission.assignment?.title || "Assignment"}
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        {submission.assignment?.subject}
                      </p>

                      <p className="mt-3 text-xs text-slate-400">
                        {submission.fileName}
                      </p>

                      <p className="mt-2 text-xs text-slate-400">
                        Submitted: {new Date(
                          submission.submittedAt
                        ).toLocaleString("en-IN")}
                      </p>

                      <button
  type="button"
  onClick={() => handleDownload(submission)}
  disabled={downloadingId === submission._id}
  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
>
  <Download size={16} />
  {downloadingId === submission._id
    ? "Downloading..."
    : "Download Submission"}
</button>

                      {submission.status === "graded" && (
                        <div className="mt-4 rounded-xl bg-emerald-50 p-4">
                          <p className="font-bold text-emerald-700">
                            Marks: {submission.marksAwarded} / {submission.assignment?.maxMarks}
                          </p>

                          <p className="mt-2 text-sm text-emerald-700">
                            Feedback: {submission.feedback || "No feedback provided."}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Admin submissions and grading */}
          {isAdmin && (
            <section>
              <h2 className="mb-4 text-lg font-bold text-slate-900">
                Student Submissions
              </h2>

              {submissions.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-slate-300 py-10 text-center text-sm text-slate-500">
                  No students have submitted this assignment yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {submissions.map((submission) => {
                    const grade = grades[submission._id] || {
                      marksAwarded: submission.marksAwarded ?? "",
                      feedback: submission.feedback || ""
                    };

                    return (
                      <div
                        key={submission._id}
                        className="rounded-2xl border border-slate-200 bg-white p-6"
                      >
                        <div className="flex flex-col justify-between gap-3 sm:flex-row">
                          <div>
                            <h3 className="font-bold text-slate-900">
                              {submission.student?.name || "Student"}
                            </h3>

                            <p className="mt-1 text-sm text-slate-500">
                              {submission.student?.email}
                            </p>

                            <p className="mt-2 text-xs text-slate-400">
                              Submitted: {new Date(
                                submission.submittedAt
                              ).toLocaleString("en-IN")}
                            </p>
                          </div>

                          <span className="h-fit rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
                            {submission.status}
                          </span>
                        </div>

                        <div className="mt-4 rounded-xl bg-slate-50 p-4">
                          <p className="text-sm font-medium text-slate-700">
                            {submission.fileName}
                          </p>
<button
  type="button"
  onClick={() => handleDownload(submission)}
  disabled={downloadingId === submission._id}
  className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 disabled:opacity-50"
>
  <Download size={16} />
  {downloadingId === submission._id
    ? "Downloading..."
    : "Download Student File"}
</button>
                        </div>

                        <div className="mt-5 space-y-3">
                          <label className="block text-sm font-semibold text-slate-700">
                            Marks Awarded (out of {selectedAssignmentData?.maxMarks})
                          </label>

                          <input
                            type="number"
                            min="0"
                            max={selectedAssignmentData?.maxMarks}
                            value={grade.marksAwarded}
                            onChange={(e) =>
                              setGrades((prev) => ({
                                ...prev,
                                [submission._id]: {
                                  ...grade,
                                  marksAwarded: e.target.value
                                }
                              }))
                            }
                            placeholder="Enter marks"
                            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
                          />

                          <textarea
                            rows={3}
                            value={grade.feedback}
                            onChange={(e) =>
                              setGrades((prev) => ({
                                ...prev,
                                [submission._id]: {
                                  ...grade,
                                  feedback: e.target.value
                                }
                              }))
                            }
                            placeholder="Write feedback for the student..."
                            className="w-full rounded-xl border border-slate-200 p-4 text-sm"
                          />

                          <button
                            onClick={() => handleGrade(submission)}
                            disabled={gradingId === submission._id}
                            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                          >
                            <CheckCircle size={17} />
                            {gradingId === submission._id
                              ? "Saving..."
                              : "Save Grade & Feedback"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}
