
import express from "express";

import {
  submitAssignment,
  getMySubmissions,
  getAssignmentSubmissions,
  gradeSubmission
} from "../controllers/submissionController.js";

import {
  protect,
  adminOnly
} from "../middleware/authMiddleware.js";

import upload from "../middleware/upload.js";

const router = express.Router();

// Student submits or resubmits an assignment
router.post(
  "/:assignmentId",
  protect,
  upload.single("file"),
  submitAssignment
);

// Student views their submissions
router.get(
  "/my",
  protect,
  getMySubmissions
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
