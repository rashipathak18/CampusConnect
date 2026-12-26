
import express from "express";

import {
  getAssignments,
  createAssignment,
  updateAssignment,
  deleteAssignment
} from "../controllers/assignmentController.js";

import {
  protect,
  adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Get all assignments - Logged-in users
router.get("/", protect, getAssignments);

// Create assignment - Admin only
router.post("/", protect, adminOnly, createAssignment);

// Update assignment - Admin only
router.put("/:id", protect, adminOnly, updateAssignment);

// Delete assignment - Admin only
router.delete("/:id", protect, adminOnly, deleteAssignment);

export default router;
