
import express from "express";

import {
  getPosts,
  createPost,
  deletePost,
  toggleLike,
  addComment
} from "../controllers/postController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Get all community posts
router.get("/", protect, getPosts);

// Create a new post
router.post("/", protect, createPost);

// Delete own post
router.delete("/:id", protect, deletePost);

// Like or unlike a post
router.post("/:id/like", protect, toggleLike);

// Add a comment
router.post("/:id/comments", protect, addComment);

export default router;
