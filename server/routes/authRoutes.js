import express from "express";

import {
  registerUser,
  loginUser
} from "../controllers/authController.js";

import {
  loginLimiter,
  registerLimiter
} from "../middleware/rateLimitMiddleware.js";

const router = express.Router();

router.post("/register", registerLimiter, registerUser);
router.post("/login", loginLimiter, loginUser);

export default router;