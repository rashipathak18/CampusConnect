
import Submission from "../models/Submission.js";
import Assignment from "../models/Assignment.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import { sendNotification } from "../utils/notificationService.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDirectory = path.resolve(__dirname, "../uploads");

const removeUploadedFile = (fileUrl) => {
  const fileName = path.basename(fileUrl || "");

  if (!fileName) return;

  const filePath = path.join(uploadsDirectory, fileName);

  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
};

// Submit assignment
export const submitAssignment = async (req, res) => {
  try {
    if (req.user.role !== "student") {
      if (req.file) fs.unlinkSync(req.file.path);

      return res.status(403).json({
        success: false,
        message: "Only students can submit assignments."
      });
    }

    const { assignmentId } = req.params;

    if (!mongoose.isValidObjectId(assignmentId)) {
      if (req.file) fs.unlinkSync(req.file.path);

      return res.status(400).json({
        success: false,
        message: "Invalid assignment ID."
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a submission file."
      });
    }

    const assignment = await Assignment.findById(assignmentId);

    if (!assignment) {
      fs.unlinkSync(req.file.path);

      return res.status(404).json({
        success: false,
        message: "Assignment not found."
      });
    }

    if (new Date() > new Date(assignment.dueDate)) {
      fs.unlinkSync(req.file.path);

      return res.status(400).json({
        success: false,
        message: "Assignment deadline has passed."
      });
    }

    const existingSubmission = await Submission.findOne({
      assignment: assignmentId,
      student: req.user.id
    });

    const oldFileUrl = existingSubmission?.fileUrl;

    const submission = await Submission.findOneAndUpdate(
      {
        assignment: assignmentId,
        student: req.user.id
      },
      {
        assignment: assignmentId,
        student: req.user.id,
        fileName: req.file.originalname,
        fileUrl: `/uploads/${req.file.filename}`,
        submittedAt: new Date(),
        status: "submitted",
        marksAwarded: null,
        feedback: ""
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    if (oldFileUrl) {
      removeUploadedFile(oldFileUrl);
    }

    res.status(201).json({
      success: true,
      message: "Assignment submitted successfully!",
      submission
    });

  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get logged-in student's submissions
export const getMySubmissions = async (req, res) => {
  try {
    const submissions = await Submission.find({
      student: req.user.id
    })
      .populate("assignment", "title subject dueDate maxMarks")
      .sort({ submittedAt: -1 });

    res.status(200).json({
      success: true,
      count: submissions.length,
      submissions
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get submissions for an assignment (Admin)
export const getAssignmentSubmissions = async (req, res) => {
  try {
    const submissions = await Submission.find({
      assignment: req.params.assignmentId
    })
      .populate("student", "name email")
      .sort({ submittedAt: -1 });

    res.status(200).json({
      success: true,
      count: submissions.length,
      submissions
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Grade a student's submission (Admin)
export const gradeSubmission = async (req, res) => {
  try {
    const { marksAwarded, feedback } = req.body;

    const submission = await Submission.findById(
      req.params.submissionId
    ).populate("assignment", "maxMarks");

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: "Submission not found."
      });
    }

    const marks = Number(marksAwarded);

    if (
      marksAwarded === undefined ||
      marksAwarded === null ||
      !Number.isFinite(marks) ||
      marks < 0 ||
      marks > submission.assignment.maxMarks
    ) {
      return res.status(400).json({
        success: false,
        message: `Marks must be between 0 and ${submission.assignment.maxMarks}.`
      });
    }

    submission.marksAwarded = marks;
    submission.feedback =
      typeof feedback === "string" ? feedback.trim() : "";
    submission.status = "graded";

    await submission.save();
    await sendNotification(req.app.get("io"), {
  recipient: submission.student,
  title: "Assignment Graded!",
  message: `Your assignment has been graded. You received ${marks}/${submission.assignment.maxMarks} marks.`,
  type: "grade",
  link: "/submissions"
});

    res.status(200).json({
      success: true,
      message: "Submission graded successfully!",
      submission
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Securely download a submission file
export const downloadSubmission = async (req, res) => {
  try {
    const { submissionId } = req.params;

    if (!mongoose.isValidObjectId(submissionId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid submission ID."
      });
    }

    const submission = await Submission.findById(submissionId);

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: "Submission not found."
      });
    }

    // Students can download only their own files.
    // Admins can download all submissions.
    if (
      req.user.role !== "admin" &&
      submission.student.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to download this file."
      });
    }

    const fileName = path.basename(submission.fileUrl || "");

    if (!fileName) {
      return res.status(404).json({
        success: false,
        message: "Submission file not found."
      });
    }

    const filePath = path.resolve(
      uploadsDirectory,
      fileName
    );

    if (!filePath.startsWith(uploadsDirectory + path.sep)) {
      return res.status(403).json({
        success: false,
        message: "Invalid file path."
      });
    }

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: "Submission file is missing."
      });
    }

    res.download(
      filePath,
      path.basename(submission.fileName),
      (error) => {
        if (error && !res.headersSent) {
          res.status(500).json({
            success: false,
            message: "Unable to download submission."
          });
        }
      }
    );

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to download submission."
    });
  }
};
