
import express from "express";
import protect from "../middleware/authMiddleware.js";

import {
  getMemories,
  createMemory,
  removeMemory
} from "../controllers/memoryController.js";

const router = express.Router();

router.get("/", protect, getMemories);
router.post("/", protect, createMemory);
router.delete("/:id", protect, removeMemory);

export default router;
