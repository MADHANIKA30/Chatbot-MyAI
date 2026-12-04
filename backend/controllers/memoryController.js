
import {
  getUserMemories,
  saveUserMemory,
  deleteUserMemory
} from "../services/memoryService.js";

export const getMemories = async (req, res) => {
  try {
    const memories = await getUserMemories(req.user._id);

    return res.status(200).json(memories);
  } catch (error) {
    return res.status(500).json({
      message: "Unable to fetch memories"
    });
  }
};

export const createMemory = async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || typeof content !== "string" || !content.trim()) {
      return res.status(400).json({
        message: "Memory content is required"
      });
    }

    const memory = await saveUserMemory(
      req.user._id,
      content.trim()
    );

    return res.status(201).json({
      message: "Memory saved successfully",
      memory
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to save memory"
    });
  }
};

export const removeMemory = async (req, res) => {
  try {
    const memory = await deleteUserMemory(
      req.user._id,
      req.params.id
    );

    if (!memory) {
      return res.status(404).json({
        message: "Memory not found"
      });
    }

    return res.status(200).json({
      message: "Memory deleted successfully"
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to delete memory"
    });
  }
};
