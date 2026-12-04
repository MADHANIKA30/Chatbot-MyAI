
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import Memory from "../models/Memory.js";
import generateAIResponse from "../services/aiService.js";

// SEND MESSAGE
export const sendMessage = async (req, res) => {
  try {
    const { message, conversationId } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        message: "Please enter a message"
      });
    }

    let conversation;

    if (conversationId) {
      conversation = await Conversation.findOne({
        _id: conversationId,
        user: req.user._id
      });

      if (!conversation) {
        return res.status(404).json({
          message: "Conversation not found"
        });
      }
    } else {
      conversation = await Conversation.create({
        user: req.user._id,
        title: message.trim().slice(0, 40)
      });
    }

    const userMessage = await Message.create({
      conversation: conversation._id,
      user: req.user._id,
      role: "user",
      content: message.trim()
    });

    const previousMessages = await Message.find({
      conversation: conversation._id,
      user: req.user._id
    }).sort({ createdAt: 1 });

    const memories = await Memory.find({
      user: req.user._id
    }).sort({ createdAt: -1 }).limit(30);

    const reply = await generateAIResponse(
      previousMessages,
      memories
    );

    const assistantMessage = await Message.create({
      conversation: conversation._id,
      user: req.user._id,
      role: "assistant",
      content: reply
    });

    return res.status(200).json({
      conversationId: conversation._id,
      userMessage,
      assistantMessage
    });
  } catch (error) {
    console.error("Chat error:", error);

    return res.status(500).json({
      message: "Unable to generate AI response",
      error: error.message
    });
  }
};

// GET USER CONVERSATIONS
export const getConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find({
      user: req.user._id
    }).sort({ updatedAt: -1 });

    return res.status(200).json(conversations);
  } catch (error) {
    return res.status(500).json({
      message: "Unable to fetch conversations"
    });
  }
};

// GET MESSAGES FROM ONE CONVERSATION
export const getConversationMessages = async (req, res) => {
  try {
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!conversation) {
      return res.status(404).json({
        message: "Conversation not found"
      });
    }

    const messages = await Message.find({
      conversation: conversation._id,
      user: req.user._id
    }).sort({ createdAt: 1 });

    return res.status(200).json(messages);
  } catch (error) {
    return res.status(500).json({
      message: "Unable to fetch messages"
    });
  }
};

// DELETE CONVERSATION
export const deleteConversation = async (req, res) => {
  try {
    const conversation = await Conversation.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!conversation) {
      return res.status(404).json({
        message: "Conversation not found"
      });
    }

    await Message.deleteMany({
      conversation: conversation._id,
      user: req.user._id
    });

    return res.status(200).json({
      message: "Conversation deleted successfully"
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to delete conversation"
    });
  }
};
