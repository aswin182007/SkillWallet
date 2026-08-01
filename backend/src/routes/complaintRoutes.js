const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const Complaint = require('../models/Complaint');
const User = require('../models/User');
const validate = require('../middleware/validate');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

// Create a new complaint (USER role)
router.post(
  '/',
  [
    authMiddleware,
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('category').notEmpty().withMessage('Category is required'),
    body('priority').optional().isIn(['Low', 'Medium', 'High', 'Urgent']),
    validate,
  ],
  async (req, res) => {
    try {
      const { title, description, category, priority, attachments } = req.body;

      const complaint = new Complaint({
        title,
        description,
        category,
        priority: priority || 'Medium',
        userId: req.user.userId,
        attachments: attachments || [],
        history: [
          {
            status: 'Pending',
            updatedBy: req.user.userId,
            comment: 'Complaint created by user.',
          },
        ],
      });

      await complaint.save();
      await complaint.populate('userId', 'name email');

      res.status(201).json({
        message: 'Complaint submitted successfully',
        complaint,
      });
    } catch (error) {
      console.error('Complaint creation error:', error);
      res.status(500).json({ message: 'Server error while submitting complaint' });
    }
  }
);

// Get complaints list based on role
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { status, category, priority } = req.query;
    let filter = {};

    if (status) filter.status = status;
    if (category) filter.category = category;
    if (priority) filter.priority = priority;

    if (req.user.role === 'USER') {
      filter.userId = req.user.userId;
    } else if (req.user.role === 'AGENT') {
      filter.agentId = req.user.userId;
    }

    const complaints = await Complaint.find(filter)
      .populate('userId', 'name email department')
      .populate('agentId', 'name email department')
      .sort({ createdAt: -1 });

    res.json({ count: complaints.length, complaints });
  } catch (error) {
    console.error('Fetch complaints error:', error);
    res.status(500).json({ message: 'Server error while fetching complaints' });
  }
});

// Get complaint details by ID
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('userId', 'name email phone department')
      .populate('agentId', 'name email phone department')
      .populate('history.updatedBy', 'name role');

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Security check: USER can only access their own complaint
    if (req.user.role === 'USER' && complaint.userId._id.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Access denied to this complaint' });
    }

    // AGENT can only access assigned complaint unless ADMIN
    if (
      req.user.role === 'AGENT' &&
      complaint.agentId &&
      complaint.agentId._id.toString() !== req.user.userId
    ) {
      return res.status(403).json({ message: 'Access denied to this unassigned agent complaint' });
    }

    res.json({ complaint });
  } catch (error) {
    console.error('Fetch complaint by ID error:', error);
    res.status(500).json({ message: 'Server error while fetching complaint details' });
  }
});

// Update complaint status (AGENT & ADMIN)
router.patch(
  '/:id/status',
  [
    authMiddleware,
    roleMiddleware(['AGENT', 'ADMIN']),
    body('status')
      .isIn(['Pending', 'Assigned', 'In Progress', 'Resolved', 'Rejected'])
      .withMessage('Invalid status value'),
    validate,
  ],
  async (req, res) => {
    try {
      const { status, comment } = req.body;
      const complaint = await Complaint.findById(req.params.id);

      if (!complaint) {
        return res.status(404).json({ message: 'Complaint not found' });
      }

      // Check agent assignment authorization
      if (
        req.user.role === 'AGENT' &&
        complaint.agentId &&
        complaint.agentId.toString() !== req.user.userId
      ) {
        return res.status(403).json({ message: 'You are not assigned to handle this complaint' });
      }

      complaint.status = status;
      complaint.history.push({
        status,
        updatedBy: req.user.userId,
        comment: comment || `Status updated to ${status}`,
      });

      await complaint.save();
      await complaint.populate('userId agentId history.updatedBy', 'name role email');

      res.json({
        message: `Complaint status updated to ${status}`,
        complaint,
      });
    } catch (error) {
      console.error('Update status error:', error);
      res.status(500).json({ message: 'Server error updating complaint status' });
    }
  }
);

// Assign Agent to Complaint (ADMIN role)
router.patch(
  '/:id/assign',
  [
    authMiddleware,
    roleMiddleware(['ADMIN']),
    body('agentId').notEmpty().withMessage('Agent ID is required'),
    validate,
  ],
  async (req, res) => {
    try {
      const { agentId } = req.body;
      const agent = await User.findOne({ _id: agentId, role: 'AGENT' });
      if (!agent) {
        return res.status(404).json({ message: 'Valid support agent not found' });
      }

      const complaint = await Complaint.findById(req.params.id);
      if (!complaint) {
        return res.status(404).json({ message: 'Complaint not found' });
      }

      complaint.agentId = agentId;
      complaint.status = complaint.status === 'Pending' ? 'Assigned' : complaint.status;
      complaint.history.push({
        status: complaint.status,
        updatedBy: req.user.userId,
        comment: `Assigned to Agent: ${agent.name}`,
      });

      await complaint.save();
      await complaint.populate('userId agentId history.updatedBy', 'name role email');

      res.json({
        message: `Complaint assigned to ${agent.name}`,
        complaint,
      });
    } catch (error) {
      console.error('Assign agent error:', error);
      res.status(500).json({ message: 'Server error assigning agent' });
    }
  }
);

module.exports = router;
