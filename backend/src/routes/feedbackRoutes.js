const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const Feedback = require('../models/Feedback');
const Complaint = require('../models/Complaint');
const { authMiddleware } = require('../middleware/auth');
const validate = require('../middleware/validate');

// Create Feedback for a complaint
router.post(
  '/',
  [
    authMiddleware,
    body('complaintId').notEmpty().withMessage('Complaint ID is required'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    validate,
  ],
  async (req, res) => {
    try {
      const { complaintId, rating, comments } = req.body;

      const complaint = await Complaint.findById(complaintId);
      if (!complaint) {
        return res.status(404).json({ message: 'Complaint not found' });
      }

      if (complaint.userId.toString() !== req.user.userId) {
        return res.status(403).json({ message: 'You can only leave feedback on your own complaints' });
      }

      const existingFeedback = await Feedback.findOne({ complaintId });
      if (existingFeedback) {
        return res.status(400).json({ message: 'Feedback has already been submitted for this complaint' });
      }

      const feedback = new Feedback({
        complaintId,
        userId: req.user.userId,
        rating,
        comments: comments || '',
      });

      await feedback.save();

      res.status(201).json({ message: 'Feedback submitted successfully', feedback });
    } catch (error) {
      console.error('Submit feedback error:', error);
      res.status(500).json({ message: 'Server error submitting feedback' });
    }
  }
);

// Get feedback for a specific complaint
router.get('/complaint/:complaintId', authMiddleware, async (req, res) => {
  try {
    const feedback = await Feedback.findOne({ complaintId: req.params.complaintId }).populate(
      'userId',
      'name email'
    );
    res.json({ feedback: feedback || null });
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching feedback' });
  }
});

module.exports = router;
