import { Router } from "express";
import { createChat, getChatById, getChats } from "../controllers/chat.controller";
import { authenticate } from "../middleware/auth";
const router = Router();
router.use(authenticate);
router.get("/", getChats);
router.post("/", createChat);
router.get("/:id", getChatById);
export default router;