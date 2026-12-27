
import Submission from "../models/Submission.js";
import Assignment from "../models/Assignment.js";

import fs from "fs";
import fsPromises from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";

import { sendNotification } from "../utils/notificationService.js";

import {
  uploadDocument,
  deleteCloudinaryDocument,
  getPrivateDocumentUrl
} from "../services/cloudinaryStorage.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadsDirectory = path.resolve(
  __dirname,
  "../uploads"
);

const mimeTypes = {
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".ppt": "application/vnd.ms-powerpoint",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation"
};

// Resolve existing local files safely
function getLocalFilePath(fileUrl) {
  const fileName = path.basename(fileUrl || "");

  if (!fileName) return null;

  const filePath = path.resolve(
    uploadsDirectory,
    fileName
  );

  if (!filePath.startsWith(uploadsDirectory + path.sep)) {
    return null;
  }

  return filePath;
}

// Remove old local submission
async function removeLocalFile(fileUrl) {
  const filePath = getLocalFilePath(fileUrl);

  if (!filePath) return;

  await fsPromises.rm(filePath, {
    force: true
  });
}

// Delete an old submission from its storage provider
async function removeStoredSubmission(submission) {
  if (!submission) return;

  try {
    if (submission.storageProvider === "cloudinary") {
      if (submission.cloudinaryPublicId) {
        await deleteCloudinaryDocument({
          publicId: submission.cloudinaryPublicId,
          resourceType:
            submission.cloudinaryResourceType || "raw",
          deliveryType:
            submission.cloudinaryDeliveryType || "authenticated"
        });
      }
    } else {
      await removeLocalFile(submission.fileUrl);
    }
  } catch (error) {
    console.error(
      "Old submission cleanup failed:",
      error.message
    );
  }
}

// Retrieve a file from local storage or Cloudinary
async function getSubmissionBuffer(submission) {
  if (submission.storageProvider === "cloudinary") {
    if (!submission.cloudinaryPublicId) {
      throw new Error("Cloudinary file reference is missing.");
    }

    const extension = path.extname(
      submission.fileName || ""
    ).toLowerCase();

    const downloadUrl = getPrivateDocumentUrl({
      publicId: submission.cloudinaryPublicId,
      format: extension.slice(1),
      resourceType:
        submission.cloudinaryResourceType || "raw",
      deliveryType:
        submission.cloudinaryDeliveryType || "authenticated",
      expiresInSeconds: 120,
      attachment: false
    });

    const response = await fetch(downloadUrl);

    if (!response.ok) {
      throw new Error("Unable to retrieve Cloudinary submission.");
    }

    return Buffer.from(await response.arrayBuffer());
  }

  const filePath = getLocalFilePath(submission.fileUrl);

  if (!filePath || !fs.existsSync(filePath)) {
    throw new Error("Local submission file not found.");
  }

  return fsPromises.readFile(filePath);
}

// --------------------------------------------------
// STUDENT: Submit or resubmit assignment
// --------------------------------------------------

export const submitAssignment = async (req, res) => {
  let cloudinaryAsset = null;
  let databaseSaved = false;

  try {
    // Only students can submit assignments
    if (req.user.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Only students can submit assignments."
      });
    }

    const { assignmentId } = req.params;
    const studentId = req.user.id || req.user._id;

    if (!mongoose.isValidObjectId(assignmentId)) {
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

    // Check assignment
    const assignment = await Assignment.findById(
      assignmentId
    );

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found."
      });
    }

    // Check deadline
    if (
      assignment.dueDate &&
      new Date() > new Date(assignment.dueDate)
    ) {
      return res.status(400).json({
        success: false,
        message: "Assignment deadline has passed."
      });
    }

    // Find previous submission
    const existingSubmission = await Submission.findOne({
      assignment: assignmentId,
      student: studentId
    });

    // Upload new file to Cloudinary
    const uploadResult = await uploadDocument({
      filePath: req.file.path,
      originalName: req.file.originalname,
      folder: "submissions"
    });

    cloudinaryAsset = uploadResult;

    // Save or update submission
    const submission = await Submission.findOneAndUpdate(
      {
        assignment: assignmentId,
        student: studentId
      },
      {
        $set: {
          assignment: assignmentId,
          student: studentId,

          fileName: req.file.originalname,
          fileUrl: uploadResult.fileUrl,

          storageProvider: "cloudinary",
          cloudinaryPublicId: uploadResult.publicId,
          cloudinaryAssetId: uploadResult.assetId,
          cloudinaryResourceType: uploadResult.resourceType,
          cloudinaryDeliveryType: uploadResult.deliveryType,

          submittedAt: new Date(),
          status: "submitted",
          marksAwarded: null,
          feedback: ""
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    databaseSaved = true;

    // Delete old file only after new submission is saved
    if (
      existingSubmission &&
      existingSubmission.fileUrl !== uploadResult.fileUrl
    ) {
      await removeStoredSubmission(existingSubmission);
    }

    res.status(201).json({
      success: true,
      message: "Assignment submitted successfully to Cloudinary!",
      submission
    });

  } catch (error) {
    console.error(
      "Assignment submission error:",
      error.message
    );

    // Remove newly uploaded Cloudinary file if DB save failed
    if (cloudinaryAsset && !databaseSaved) {
      try {
        await deleteCloudinaryDocument({
          publicId: cloudinaryAsset.publicId,
          resourceType: cloudinaryAsset.resourceType,
          deliveryType: cloudinaryAsset.deliveryType
        });
      } catch (cleanupError) {
        console.error(
          "Cloudinary rollback failed:",
          cleanupError.message
        );
      }
    }

    res.status(500).json({
      success: false,
      message: "Unable to submit assignment. Please try again."
    });

  } finally {
    // Remove temporary local upload
    if (req.file?.path) {
      try {
        await fsPromises.rm(req.file.path, {
          force: true
        });
      } catch (cleanupError) {
        console.error(
          "Temporary upload cleanup failed:",
          cleanupError.message
        );
      }
    }
  }
};

// --------------------------------------------------
// STUDENT: Get own submissions
// --------------------------------------------------

export const getMySubmissions = async (req, res) => {
  try {
    const studentId = req.user.id || req.user._id;

    const submissions = await Submission.find({
      student: studentId
    })
      .populate(
        "assignment",
        "title subject dueDate maxMarks"
      )
      .sort({ submittedAt: -1 });

    res.status(200).json({
      success: true,
      count: submissions.length,
      submissions
    });

  } catch (error) {
    console.error("Get my submissions error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to load your submissions."
    });
  }
};

// --------------------------------------------------
// ADMIN: Get all submissions for an assignment
// --------------------------------------------------

export const getAssignmentSubmissions = async (req, res) => {
  try {
    const { assignmentId } = req.params;

    if (!mongoose.isValidObjectId(assignmentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid assignment ID."
      });
    }

    const submissions = await Submission.find({
      assignment: assignmentId
    })
      .populate("student", "name email")
      .sort({ submittedAt: -1 });

    res.status(200).json({
      success: true,
      count: submissions.length,
      submissions
    });

  } catch (error) {
    console.error(
      "Get assignment submissions error:",
      error.message
    );

    res.status(500).json({
      success: false,
      message: "Unable to load assignment submissions."
    });
  }
};

// --------------------------------------------------
// ADMIN: Grade submission
// --------------------------------------------------

export const gradeSubmission = async (req, res) => {
  try {
    const { marksAwarded, feedback } = req.body;

    if (!mongoose.isValidObjectId(req.params.submissionId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid submission ID."
      });
    }

    const submission = await Submission.findById(
      req.params.submissionId
    ).populate("assignment", "maxMarks");

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: "Submission not found."
      });
    }

    if (!submission.assignment) {
      return res.status(404).json({
        success: false,
        message: "Associated assignment not found."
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

    if (
      feedback !== undefined &&
      typeof feedback !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Feedback must be text."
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
    console.error("Grade submission error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to grade submission."
    });
  }
};

// --------------------------------------------------
// STUDENT / ADMIN: Securely download submission
// --------------------------------------------------

export const downloadSubmission = async (req, res) => {
  try {
    const { submissionId } = req.params;

    if (!mongoose.isValidObjectId(submissionId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid submission ID."
      });
    }

    const submission = await Submission.findById(
      submissionId
    );

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: "Submission not found."
      });
    }

    const studentId = req.user.id || req.user._id;

    // Students can download only their own submissions
    // Admins can download all submissions
    if (
      req.user.role !== "admin" &&
      submission.student.toString() !== studentId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to download this file."
      });
    }

    const extension = path.extname(
      submission.fileName || ""
    ).toLowerCase();

    const buffer = await getSubmissionBuffer(submission);

    const contentType =
      mimeTypes[extension] || "application/octet-stream";

    const safeFileName = path.basename(
      submission.fileName || "submission"
    );

    res.set({
      "Content-Type": contentType,
      "Content-Length": buffer.length,
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(safeFileName)}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff"
    });

    res.status(200).send(buffer);

  } catch (error) {
    console.error(
      "Download submission error:",
      error.message
    );

    res.status(500).json({
      success: false,
      message: "Unable to download submission."
    });
  }
};
