
import Ticket from "../models/Ticket.js";
import { sendNotification } from "../utils/notificationService.js";
// Create a support ticket (Student)
export const createTicket = async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Only students can create support tickets."
      });
    }

    const {
      subject,
      description,
      category,
      priority
    } = req.body;

    if (
      typeof subject !== "string" ||
      !subject.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      !category
    ) {
      return res.status(400).json({
        success: false,
        message: "Subject, description and category are required."
      });
    }

    const ticket = await Ticket.create({
      student: req.user.id,
      subject: subject.trim(),
      description: description.trim(),
      category,
      priority: priority || "Medium"
    });
await ticket.save();

// Notify the student about ticket update
await sendNotification(req.app.get("io"), {
  recipient: ticket.student,
  title: "Helpdesk Ticket Updated",
  message: `Your ticket "${ticket.subject}" has been updated. Status: ${ticket.status}. ${ticket.adminResponse ? "Admin Response: " + ticket.adminResponse : ""}`,
  type: "helpdesk",
  link: "/helpdesk"
});

await ticket.populate("student", "name email");

    res.status(201).json({
      success: true,
      message: "Support ticket created successfully!",
      ticket
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Get logged-in student's tickets
export const getMyTickets = async (req, res) => {
  try {
    const tickets = await Ticket.find({
      student: req.user.id
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tickets.length,
      tickets
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Admin views all support tickets
export const getAllTickets = async (req, res) => {
  try {
    const tickets = await Ticket.find()
      .populate("student", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tickets.length,
      tickets
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Admin updates ticket status and response
export const updateTicket = async (req, res) => {
  try {
    const { status, adminResponse, priority } = req.body;

    const allowedStatuses = [
      "Open",
      "In Progress",
      "Resolved"
    ];

    const allowedPriorities = [
      "Low",
      "Medium",
      "High"
    ];

    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Support ticket not found."
      });
    }

    if (status !== undefined) {
      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid ticket status."
        });
      }

      ticket.status = status;

      ticket.resolvedAt =
        status === "Resolved" ? new Date() : null;
    }

    if (adminResponse !== undefined) {
      if (
        typeof adminResponse !== "string" ||
        adminResponse.length > 2000
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid admin response."
        });
      }

      ticket.adminResponse = adminResponse.trim();
    }

    if (priority !== undefined) {
      if (!allowedPriorities.includes(priority)) {
        return res.status(400).json({
          success: false,
          message: "Invalid ticket priority."
        });
      }

      ticket.priority = priority;
    }

    await ticket.save();
    await ticket.populate("student", "name email");

    res.status(200).json({
      success: true,
      message: "Ticket updated successfully!",
      ticket
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
