
import express from "express";

import {
  registerUser,
  loginUser
} from "../controllers/authController.js";

const router = express.Router();

// Student registration
router.post("/register", registerUser);

// Student login
router.post("/login", loginUser);

export default router;
