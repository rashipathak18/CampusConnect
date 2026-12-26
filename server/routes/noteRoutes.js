
import express from "express";

import {
  getNotes,
  createNote,
  updateNote,
  deleteNote,
  downloadNote,
  previewNote
} from "../controllers/noteController.js";

import {
  protect,
  adminOnly
} from "../middleware/authMiddleware.js";

import {
  uploadSingle,
  validateUploadedFile
} from "../middleware/upload.js";

const router = express.Router();

// Students and admins can view notes
router.get(
  "/",
  protect,
  getNotes
);

// Authenticated users can download notes
router.get(
  "/:id/download",
  protect,
  downloadNote
);

// Authenticated users can preview documents
router.get(
  "/:id/preview",
  protect,
  previewNote
);

// Only admins can upload notes
router.post(
  "/",
  protect,
  adminOnly,
  uploadSingle,
  validateUploadedFile,
  createNote
);

// Only admins can update notes
router.put(
  "/:id",
  protect,
  adminOnly,
  updateNote
);

// Only admins can delete notes
router.delete(
  "/:id",
  protect,
  adminOnly,
  deleteNote
);

export default router;
