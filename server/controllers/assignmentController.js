
import Assignment from "../models/Assignment.js";
import { notifyAllStudents } from "../utils/notificationService.js";

// Get all assignments
export const getAssignments = async (req, res) => {
  try {
    const assignments = await Assignment.find()
      .populate("createdBy", "name email")
      .sort({ dueDate: 1 });

    res.status(200).json({
      success: true,
      count: assignments.length,
      assignments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Create assignment (Admin only)
export const createAssignment = async (req, res) => {
  try {
    const {
      title,
      description,
      subject,
      dueDate,
      maxMarks
    } = req.body;

    if (
      !title?.trim() ||
      !description?.trim() ||
      !subject?.trim() ||
      !dueDate
    ) {
      return res.status(400).json({
        success: false,
        message: "All required fields must be filled."
      });
    }

    const parsedDate = new Date(dueDate);

    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid due date."
      });
    }

    const assignment = await Assignment.create({
      title: title.trim(),
      description: description.trim(),
      subject: subject.trim(),
      dueDate: parsedDate,
      maxMarks: maxMarks ?? 100,
      createdBy: req.user.id
    });
    await notifyAllStudents(req.app.get("io"), {
  title: "New Assignment Added",
  message: `${assignment.title} has been added for ${assignment.subject}.`,
  type: "assignment",
  link: "/assignments"
});

    res.status(201).json({
      success: true,
      message: "Assignment created successfully!",
      assignment
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Update assignment (Admin only)
export const updateAssignment = async (req, res) => {
  try {
    const allowedFields = [
      "title",
      "description",
      "subject",
      "dueDate",
      "maxMarks"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No update fields provided."
      });
    }

    for (const field of ["title", "description", "subject"]) {
      if (
        updates[field] !== undefined &&
        (typeof updates[field] !== "string" || !updates[field].trim())
      ) {
        return res.status(400).json({
          success: false,
          message: `${field} cannot be empty.`
        });
      }

      if (typeof updates[field] === "string") {
        updates[field] = updates[field].trim();
      }
    }

    if (updates.dueDate !== undefined) {
      const parsedDate = new Date(updates.dueDate);

      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid due date."
        });
      }

      updates.dueDate = parsedDate;
    }

    const assignment = await Assignment.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Assignment updated successfully!",
      assignment
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Delete assignment (Admin only)
export const deleteAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findByIdAndDelete(
      req.params.id
    );

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Assignment deleted successfully!"
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};
