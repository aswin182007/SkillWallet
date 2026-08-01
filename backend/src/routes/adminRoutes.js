const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Complaint = require('../models/Complaint');
const Feedback = require('../models/Feedback');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

// Apply Admin check to all admin routes
router.use(authMiddleware, roleMiddleware(['ADMIN']));

// Get overall system analytics
router.get('/analytics', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'USER' });
    const totalAgents = await User.countDocuments({ role: 'AGENT' });
    const totalComplaints = await Complaint.countDocuments();

    const pendingComplaints = await Complaint.countDocuments({ status: 'Pending' });
    const assignedComplaints = await Complaint.countDocuments({ status: 'Assigned' });
    const inProgressComplaints = await Complaint.countDocuments({ status: 'In Progress' });
    const resolvedComplaints = await Complaint.countDocuments({ status: 'Resolved' });
    const rejectedComplaints = await Complaint.countDocuments({ status: 'Rejected' });

    // Category breakdown
    const categoryStats = await Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);

    // Average rating
    const feedbackStats = await Feedback.aggregate([
      { $group: { _id: null, avgRating: { $avg: '$rating' }, totalFeedback: { $sum: 1 } } },
    ]);

    const averageRating = feedbackStats.length > 0 ? feedbackStats[0].avgRating.toFixed(1) : 'N/A';

    res.json({
      summary: {
        totalUsers,
        totalAgents,
        totalComplaints,
        resolutionRate: totalComplaints > 0 ? ((resolvedComplaints / totalComplaints) * 100).toFixed(1) + '%' : '0%',
        averageRating,
      },
      statusDistribution: {
        pending: pendingComplaints,
        assigned: assignedComplaints,
        inProgress: inProgressComplaints,
        resolved: resolvedComplaints,
        rejected: rejectedComplaints,
      },
      categoryStats,
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ message: 'Server error retrieving admin analytics' });
  }
});

// List all support agents with assigned complaint counts
router.get('/agents', async (req, res) => {
  try {
    const agents = await User.find({ role: 'AGENT' }).select('-password').lean();

    const agentListWithCounts = await Promise.all(
      agents.map(async (agent) => {
        const assignedCount = await Complaint.countDocuments({ agentId: agent._id, status: { $ne: 'Resolved' } });
        const resolvedCount = await Complaint.countDocuments({ agentId: agent._id, status: 'Resolved' });
        return {
          ...agent,
          assignedActiveCount: assignedCount,
          resolvedCount: resolvedCount,
        };
      })
    );

    res.json({ agents: agentListWithCounts });
  } catch (error) {
    console.error('Agents list error:', error);
    res.status(500).json({ message: 'Server error fetching agents' });
  }
});

// List all registered users
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching users' });
  }
});

module.exports = router;
