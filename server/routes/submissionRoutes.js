
import express from "express";

import {
  submitAssignment,
  getMySubmissions,
  getAssignmentSubmissions,
  gradeSubmission,
  downloadSubmission
} from "../controllers/submissionController.js";

import {
  protect,
  adminOnly
} from "../middleware/authMiddleware.js";

import {
  uploadSingle,
  validateUploadedFile
} from "../middleware/upload.js";

const router = express.Router();

// Student submits or resubmits an assignment
router.post(
  "/:assignmentId",
  protect,
  uploadSingle,
  validateUploadedFile,
  submitAssignment
);

// Student views their own submissions
router.get(
  "/my",
  protect,
  getMySubmissions
);

// Authenticated users can download authorized submissions
router.get(
  "/:submissionId/download",
  protect,
  downloadSubmission
);

// Admin views submissions for an assignment
router.get(
  "/assignment/:assignmentId",
  protect,
  adminOnly,
  getAssignmentSubmissions
);

// Admin grades a submission
router.patch(
  "/:submissionId/grade",
  protect,
  adminOnly,
  gradeSubmission
);

export default router;
