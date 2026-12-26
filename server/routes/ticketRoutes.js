
import express from "express";

import {
  createTicket,
  getMyTickets,
  getAllTickets,
  updateTicket
} from "../controllers/ticketController.js";

import {
  protect,
  adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Student creates a ticket
router.post("/", protect, createTicket);

// Student views own tickets
router.get("/my", protect, getMyTickets);

// Admin views all tickets
router.get("/", protect, adminOnly, getAllTickets);

// Admin updates ticket status and response
router.put("/:id", protect, adminOnly, updateTicket);

export default router;
