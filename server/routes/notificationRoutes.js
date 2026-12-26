
import express from "express";

import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification
} from "../controllers/notificationController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Get logged-in user's notifications
router.get("/", protect, getNotifications);

// Mark all notifications as read
router.patch("/read-all", protect, markAllAsRead);

// Mark one notification as read
router.patch("/:id/read", protect, markAsRead);

// Delete one notification
router.delete("/:id", protect, deleteNotification);

export default router;
