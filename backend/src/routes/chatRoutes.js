const express = require('express');
const router = express.Router();
const ChatMessage = require('../models/ChatMessage');
const Complaint = require('../models/Complaint');
const { authMiddleware } = require('../middleware/auth');
const { body } = require('express-validator');
const validate = require('../middleware/validate');

// Get messages for a complaint
router.get('/:complaintId', authMiddleware, async (req, res) => {
  try {
    const { complaintId } = req.params;
    const complaint = await Complaint.findById(complaintId);
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    const messages = await ChatMessage.find({ complaintId })
      .populate('senderId', 'name role email')
      .sort({ createdAt: 1 });

    res.json({ messages });
  } catch (error) {
    console.error('Fetch chat error:', error);
    res.status(500).json({ message: 'Server error retrieving messages' });
  }
});

// Post a new message
router.post(
  '/:complaintId',
  [
    authMiddleware,
    body('message').trim().notEmpty().withMessage('Message text cannot be empty'),
    validate,
  ],
  async (req, res) => {
    try {
      const { complaintId } = req.params;
      const { message } = req.body;

      const complaint = await Complaint.findById(complaintId);
      if (!complaint) {
        return res.status(404).json({ message: 'Complaint not found' });
      }

      const newMsg = new ChatMessage({
        complaintId,
        senderId: req.user.userId,
        message,
      });

      await newMsg.save();
      await newMsg.populate('senderId', 'name role email');

      res.status(201).json({ message: 'Message sent', chatMessage: newMsg });
    } catch (error) {
      console.error('Post message error:', error);
      res.status(500).json({ message: 'Server error sending message' });
    }
  }
);

module.exports = router;
