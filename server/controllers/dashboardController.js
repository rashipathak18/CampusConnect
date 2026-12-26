
import User from "../models/User.js";
import Note from "../models/Note.js";
import Assignment from "../models/Assignment.js";
import Submission from "../models/Submission.js";
import Event from "../models/Event.js";
import Ticket from "../models/Ticket.js";
import Post from "../models/Post.js";

// Get admin dashboard statistics
export const getDashboardStats = async (req, res) => {
  try {
    const [
      totalStudents,
      totalNotes,
      totalAssignments,
      totalSubmissions,
      pendingSubmissions,
      totalEvents,
      upcomingEvents,
      totalTickets,
      openTickets,
      inProgressTickets,
      resolvedTickets,
      totalPosts
    ] = await Promise.all([
      User.countDocuments({ role: "student" }),
      Note.countDocuments(),
      Assignment.countDocuments(),
      Submission.countDocuments(),
      Submission.countDocuments({ status: "submitted" }),
      Event.countDocuments(),
      Event.countDocuments({
        eventDate: { $gte: new Date() }
      }),
      Ticket.countDocuments(),
      Ticket.countDocuments({ status: "Open" }),
      Ticket.countDocuments({ status: "In Progress" }),
      Ticket.countDocuments({ status: "Resolved" }),
      Post.countDocuments()
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalStudents,
        totalNotes,
        totalAssignments,
        totalSubmissions,
        pendingSubmissions,
        totalEvents,
        upcomingEvents,
        totalTickets,
        openTickets,
        inProgressTickets,
        resolvedTickets,
        totalPosts
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
