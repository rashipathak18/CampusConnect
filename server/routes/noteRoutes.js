
import express from "express";
import {
  getNotes,
  createNote
} from "../controllers/noteController.js";

import upload from "../middleware/upload.js";

const router = express.Router();

// Get all notes
router.get("/", getNotes);

// Upload a new note
router.post("/", upload.single("file"), createNote);

export default router;
