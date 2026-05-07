import db from "../models/index.js";

const { Message, User } = db;

export const getMessages = async (req, res) => {
  try {
    const { userId } = req.query;
    const where = userId ? { userId: parseInt(userId) } : {};
    const messages = await Message.findAll({
      where,
      order: [["createdAt", "DESC"]]
    });
    res.status(200).json({
      success: true,
      message: "Messages fetched successfully",
      data: messages.reverse() // Client expects ascending
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

export const postMessage = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Text is required"
      });
    }

    // Since routes are public, we default to client or extract from body if needed
    const sender = req.body.sender || "client";
    const userId = req.body.userId || 1; // Default to 1 or any valid userId since it's public
    
    const message = await Message.create({
      text: text.trim(),
      sender,
      userId
    });

    res.status(201).json({
      success: true,
      message: "Message sent successfully",
      data: message
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

export default { getMessages, postMessage };
