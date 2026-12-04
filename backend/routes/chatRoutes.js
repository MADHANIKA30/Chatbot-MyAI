
import express from "express";
import protect from "../middleware/authMiddleware.js";

import {
  sendMessage,
  getConversations,
  getConversationMessages,
  deleteConversation
} from "../controllers/chatController.js";

const router = express.Router();

router.post("/message", protect, sendMessage);
router.get("/conversations", protect, getConversations);
router.get("/conversations/:id/messages", protect, getConversationMessages);
router.delete("/conversations/:id", protect, deleteConversation);

export default router;
