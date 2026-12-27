
import { useEffect, useState } from "react";
import axios from "axios";
import {
  MessageCircle,
  Heart,
  Send,
  Trash2,
  Users,
  Plus,
  Loader2
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { API_URL as API_ROOT } from "../config/api.js";

const API_URL = `${API_ROOT}/posts`;

export default function CommunityPage() {
  const { user, token } = useAuth();

  const [posts, setPosts] = useState([]);
  const [content, setContent] = useState("");
  const [commentText, setCommentText] = useState({});
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const headers = {
    Authorization: `Bearer ${token}`
  };

  // Fetch all community posts
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await axios.get(API_URL, { headers });
        setPosts(response.data.posts);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load community posts."
        );
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchPosts();
  }, [token]);

  // Create post
  async function handleCreatePost(e) {
    e.preventDefault();

    if (!content.trim()) {
      setError("Please write something before posting.");
      return;
    }

    setPosting(true);
    setError("");
    setSuccess("");

    try {
      const response = await axios.post(
        API_URL,
        { content },
        { headers }
      );

      setPosts((prev) => [
        response.data.post,
        ...prev
      ]);

      setContent("");
      setSuccess("Your post has been published!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to create post."
      );
    } finally {
      setPosting(false);
    }
  }

  // Like or unlike post
  async function handleLike(postId) {
    setError("");

    try {
      const response = await axios.post(
        `${API_URL}/${postId}/like`,
        {},
        { headers }
      );

      setPosts((prev) =>
        prev.map((post) => {
          if (post._id !== postId) return post;

          let updatedLikes = post.likes.map((id) =>
            id.toString()
          );

          if (response.data.liked) {
            updatedLikes = [...updatedLikes, user.id];
          } else {
            updatedLikes = updatedLikes.filter(
              (id) => id !== user.id
            );
          }

          return {
            ...post,
            likes: updatedLikes
          };
        })
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update like."
      );
    }
  }

  // Add comment
  async function handleComment(e, postId) {
    e.preventDefault();

    const text = commentText[postId]?.trim();

    if (!text) return;

    try {
      const response = await axios.post(
        `${API_URL}/${postId}/comments`,
        { text },
        { headers }
      );

      setPosts((prev) =>
        prev.map((post) =>
          post._id === postId
            ? {
                ...post,
                comments: response.data.comments
              }
            : post
        )
      );

      setCommentText((prev) => ({
        ...prev,
        [postId]: ""
      }));

      setSuccess("Comment added successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to add comment."
      );
    }
  }

  // Delete own post
  async function handleDelete(postId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this post?"
    );

    if (!confirmed) return;

    try {
      await axios.delete(
        `${API_URL}/${postId}`,
        { headers }
      );

      setPosts((prev) =>
        prev.filter((post) => post._id !== postId)
      );

      setSuccess("Post deleted successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete post."
      );
    }
  }

  function formatDate(date) {
    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  return (
    <div className="mx-auto max-w-4xl space-y-7">

      {/* Page heading */}
      <section>
        <p className="text-sm font-medium text-indigo-600">
          Student Network
        </p>

        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          Community
        </h1>

        <p className="mt-2 text-slate-500">
          Share ideas, connect with students and join discussions.
        </p>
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

      {/* Create post */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
            {user?.name?.charAt(0).toUpperCase() || "S"}
          </div>

          <div>
            <p className="font-semibold text-slate-800">
              {user?.name}
            </p>
            <p className="text-xs text-slate-500">
              Share something with the community
            </p>
          </div>
        </div>

        <form onSubmit={handleCreatePost}>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's on your mind?"
            maxLength={2000}
            rows={4}
            className="w-full resize-none rounded-xl border border-slate-200 p-4 text-sm outline-none focus:border-indigo-500"
          />

          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs text-slate-400">
              {content.length}/2000 characters
            </span>

            <button
              type="submit"
              disabled={posting || !content.trim()}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {posting ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Plus size={17} />
              )}
              {posting ? "Posting..." : "Create Post"}
            </button>
          </div>
        </form>
      </section>

      {/* Community statistics */}
      <section className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
          <Users size={24} />
        </div>

        <div>
          <p className="text-sm text-slate-500">
            Community Discussions
          </p>
          <p className="text-xl font-bold text-slate-900">
            {posts.length} Posts
          </p>
        </div>
      </section>

      {/* Posts feed */}
      <section className="space-y-5">
        <h2 className="text-lg font-bold text-slate-900">
          Recent Discussions
        </h2>

        {loading ? (
          <div className="py-12 text-center text-slate-500">
            <Loader2 className="mx-auto animate-spin" size={28} />
            <p className="mt-3 text-sm">Loading community posts...</p>
          </div>
        ) : posts.length > 0 ? (
          posts.map((post) => {
            const authorId =
              post.author?._id || post.author;

            const isOwner =
              authorId?.toString() === user?.id?.toString();

            const isLiked = post.likes.some(
              (id) => id.toString() === user?.id?.toString()
            );

            return (
              <article
                key={post._id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                {/* Author information */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-purple-100 font-bold text-purple-700">
                      {post.author?.name?.charAt(0).toUpperCase() || "S"}
                    </div>

                    <div>
                      <p className="font-semibold text-slate-800">
                        {post.author?.name || "Student"}
                      </p>

                      <p className="text-xs text-slate-400">
                        {formatDate(post.createdAt)}
                      </p>
                    </div>
                  </div>

                  {isOwner && (
                    <button
                      onClick={() => handleDelete(post._id)}
                      aria-label="Delete post"
                      className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>

                {/* Post content */}
                <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-slate-700">
                  {post.content}
                </p>

                {/* Like and comment counts */}
                <div className="mt-5 flex items-center justify-between border-b border-slate-100 pb-4 text-xs text-slate-500">
                  <span>
                    {post.likes.length} Likes
                  </span>

                  <span>
                    {post.comments.length} Comments
                  </span>
                </div>

                {/* Like button */}
                <div className="grid grid-cols-2 gap-3 py-3">
                  <button
                    onClick={() => handleLike(post._id)}
                    className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition ${
                      isLiked
                        ? "bg-pink-50 text-pink-600"
                        : "text-slate-500 hover:bg-slate-50"
                    }`}
                  >
                    <Heart
                      size={18}
                      fill={isLiked ? "currentColor" : "none"}
                    />
                    {isLiked ? "Liked" : "Like"}
                  </button>

                  <div className="flex items-center justify-center gap-2 text-sm font-semibold text-slate-500">
                    <MessageCircle size={18} />
                    Comments
                  </div>
                </div>

                {/* Comments */}
                <div className="space-y-3 border-t border-slate-100 pt-4">
                  {post.comments.map((comment) => (
                    <div
                      key={comment._id}
                      className="rounded-xl bg-slate-50 p-3"
                    >
                      <p className="text-xs font-semibold text-slate-700">
                        {comment.user?.name || "Student"}
                      </p>

                      <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">
                        {comment.text}
                      </p>
                    </div>
                  ))}

                  {/* Add comment */}
                  <form
                    onSubmit={(e) => handleComment(e, post._id)}
                    className="flex gap-2 pt-2"
                  >
                    <input
                      value={commentText[post._id] || ""}
                      onChange={(e) =>
                        setCommentText((prev) => ({
                          ...prev,
                          [post._id]: e.target.value
                        }))
                      }
                      placeholder="Write a comment..."
                      maxLength={1000}
                      className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                    />

                    <button
                      type="submit"
                      disabled={!commentText[post._id]?.trim()}
                      aria-label="Send comment"
                      className="rounded-xl bg-indigo-600 px-4 text-white hover:bg-indigo-700 disabled:opacity-50"
                    >
                      <Send size={17} />
                    </button>
                  </form>
                </div>
              </article>
            );
          })
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 py-12 text-center">
            <MessageCircle
              className="mx-auto text-slate-400"
              size={32}
            />

            <p className="mt-3 font-semibold text-slate-700">
              No posts yet
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Be the first student to start a discussion!
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
