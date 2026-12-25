
import express from "express";

import {
  getNotes,
  createNote,
  updateNote,
  deleteNote
} from "../controllers/noteController.js";

import upload from "../middleware/upload.js";

const router = express.Router();

// Get all notes
router.get("/", getNotes);

// Upload a new note
router.post("/", upload.single("file"), createNote);

// Update note details
router.put("/:id", updateNote);

// Delete a note
router.delete("/:id", deleteNote);

export default router;
