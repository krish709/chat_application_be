
import { Router } from "express";

import { searchUsers } from "../controllers/user.controller";
import { authenticate } from "../middleware/auth";

const router = Router();

// Get all registered users
router.get("/", authenticate, searchUsers);

export default router;
