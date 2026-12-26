
import express from "express";

import {
  getEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  registerForEvent,
  cancelRegistration
} from "../controllers/eventController.js";

import {
  protect,
  adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Get all events - Logged-in users
router.get("/", protect, getEvents);

// Create event - Admin only
router.post("/", protect, adminOnly, createEvent);

// Update event - Admin only
router.put("/:id", protect, adminOnly, updateEvent);

// Delete event - Admin only
router.delete("/:id", protect, adminOnly, deleteEvent);

// Register for an event - Student
router.post("/:id/register", protect, registerForEvent);

// Cancel event registration
router.delete("/:id/register", protect, cancelRegistration);

export default router;
