
import { Router } from "express";
import rateLimit from "express-rate-limit";
import { loginWithGoogle } from "../controllers/googleAuthController.js";

import {
  registerUser,
  loginUser,
  getUserProfile,
} from "../controllers/userAuthController.js";

import { requireUser } from "../middleware/userAuthMiddleware.js";

const router = Router();

// Public routes
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/google", rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: "draft-8", legacyHeaders: false, message: { message: "Too many sign-in attempts. Try again later." } }), loginWithGoogle);

// Protected route
router.get("/me", requireUser, getUserProfile);

export default router;
