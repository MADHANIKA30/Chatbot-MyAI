
import Memory from "../models/Memory.js";

export const getUserMemories = async (userId) => {
  return await Memory.find({ user: userId })
    .sort({ createdAt: -1 });
};

export const saveUserMemory = async (userId, content) => {
  return await Memory.create({
    user: userId,
    content
  });
};

export const deleteUserMemory = async (userId, memoryId) => {
  return await Memory.findOneAndDelete({
    _id: memoryId,
    user: userId
  });
};
