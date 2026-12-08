import { Router } from "express";
import { createMessage, getMessages } from "../controllers/message.controller";
import { authenticate } from "../middleware/auth";
const router = Router();
router.use(authenticate);
router.get("/:chatId", getMessages);
router.post("/", createMessage);
export default router;