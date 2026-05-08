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
    const { text, sender, userId } = req.body;
    
    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Text is required"
      });
    }

    // Identify sender (default to client if not provided)
    const finalSender = sender || "client";
    const finalUserId = userId || 1; // Default or from auth
    
    const message = await Message.create({
      text: text.trim(),
      sender: finalSender,
      userId: finalUserId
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
