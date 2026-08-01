const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Complaint = require('./models/Complaint');
const ChatMessage = require('./models/ChatMessage');
const Feedback = require('./models/Feedback');

dotenv.config();

const seedData = async () => {
  try {
    console.log('[Database Seeder] Starting database seeding process...');

    // Clear existing collections
    await User.deleteMany({});
    await Complaint.deleteMany({});
    await ChatMessage.deleteMany({});
    await Feedback.deleteMany({});
    console.log('[Database Seeder] Cleared existing data.');

    // 1. Create Users
    const admin = new User({
      name: 'System Administrator',
      email: 'admin@resolvx.com',
      password: 'admin123',
      role: 'ADMIN',
      department: 'Management',
      phone: '+1-555-0100',
    });
    await admin.save();

    const agentTech = new User({
      name: 'Alex TechSupport',
      email: 'agent.tech@resolvx.com',
      password: 'agent123',
      role: 'AGENT',
      department: 'Technical Support',
      phone: '+1-555-0101',
    });
    await agentTech.save();

    const agentBilling = new User({
      name: 'Brenda Billing',
      email: 'agent.billing@resolvx.com',
      password: 'agent123',
      role: 'AGENT',
      department: 'Finance & Billing',
      phone: '+1-555-0102',
    });
    await agentBilling.save();

    const userJohn = new User({
      name: 'John Doe',
      email: 'user.john@gmail.com',
      password: 'user123',
      role: 'USER',
      department: 'Engineering',
      phone: '+1-555-0199',
    });
    await userJohn.save();

    const userSarah = new User({
      name: 'Sarah Connor',
      email: 'user.sarah@gmail.com',
      password: 'user123',
      role: 'USER',
      department: 'Marketing',
      phone: '+1-555-0188',
    });
    await userSarah.save();

    console.log('[Database Seeder] Created users (Admin, 2 Agents, 2 Users).');

    // 2. Create Complaints
    const complaint1 = new Complaint({
      title: 'VPN Connection Dropping Intermittently',
      description: 'The internal VPN drops connection every 15-20 minutes during remote desktop sessions, causing work loss.',
      category: 'Technical',
      priority: 'High',
      status: 'In Progress',
      userId: userJohn._id,
      agentId: agentTech._id,
      attachments: [],
      history: [
        {
          status: 'Pending',
          updatedBy: userJohn._id,
          comment: 'Complaint ticket created by user.',
          timestamp: new Date(Date.now() - 3600000 * 24),
        },
        {
          status: 'Assigned',
          updatedBy: admin._id,
          comment: 'Assigned ticket to Technical Support agent Alex.',
          timestamp: new Date(Date.now() - 3600000 * 18),
        },
        {
          status: 'In Progress',
          updatedBy: agentTech._id,
          comment: 'Investigating gateway log records and firewall session timeouts.',
          timestamp: new Date(Date.now() - 3600000 * 12),
        },
      ],
    });
    await complaint1.save();

    const complaint2 = new Complaint({
      title: 'Duplicate Monthly Subscription Charge (#INV-2026-08)',
      description: 'Account was charged twice for the monthly enterprise plan on August 1st invoice.',
      category: 'Billing',
      priority: 'Urgent',
      status: 'Resolved',
      userId: userJohn._id,
      agentId: agentBilling._id,
      attachments: [],
      history: [
        {
          status: 'Pending',
          updatedBy: userJohn._id,
          comment: 'Billing complaint ticket created.',
          timestamp: new Date(Date.now() - 3600000 * 48),
        },
        {
          status: 'Assigned',
          updatedBy: admin._id,
          comment: 'Assigned ticket to Billing Specialist Brenda.',
          timestamp: new Date(Date.now() - 3600000 * 40),
        },
        {
          status: 'In Progress',
          updatedBy: agentBilling._id,
          comment: 'Verifying merchant payment gateway transaction logs.',
          timestamp: new Date(Date.now() - 3600000 * 30),
        },
        {
          status: 'Resolved',
          updatedBy: agentBilling._id,
          comment: 'Refund transaction #REF-9982 processed. Credit will appear in 3-5 business days.',
          timestamp: new Date(Date.now() - 3600000 * 5),
        },
      ],
    });
    await complaint2.save();

    const complaint3 = new Complaint({
      title: 'Sub-account Access Permission Denied',
      description: 'Unable to grant admin role access to secondary team members in team settings.',
      category: 'Account',
      priority: 'Medium',
      status: 'Assigned',
      userId: userSarah._id,
      agentId: agentTech._id,
      attachments: [],
      history: [
        {
          status: 'Pending',
          updatedBy: userSarah._id,
          comment: 'Complaint ticket created.',
          timestamp: new Date(Date.now() - 3600000 * 10),
        },
        {
          status: 'Assigned',
          updatedBy: admin._id,
          comment: 'Assigned to Alex TechSupport.',
          timestamp: new Date(Date.now() - 3600000 * 2),
        },
      ],
    });
    await complaint3.save();

    const complaint4 = new Complaint({
      title: 'Secondary Monitor Display Flickers',
      description: 'Dual monitor setup flickers whenever USB-C dock is reconnected.',
      category: 'Hardware',
      priority: 'Low',
      status: 'Pending',
      userId: userSarah._id,
      agentId: null,
      attachments: [],
      history: [
        {
          status: 'Pending',
          updatedBy: userSarah._id,
          comment: 'Complaint submitted by user.',
          timestamp: new Date(Date.now() - 3600000 * 1),
        },
      ],
    });
    await complaint4.save();

    console.log('[Database Seeder] Created 4 sample complaints.');

    // 3. Create Chat Messages
    const chatMsgs = [
      {
        complaintId: complaint1._id,
        senderId: userJohn._id,
        message: 'Hello Alex, the VPN disconnects mostly around 2 PM every day.',
        createdAt: new Date(Date.now() - 3600000 * 15),
      },
      {
        complaintId: complaint1._id,
        senderId: agentTech._id,
        message: 'Hi John, thanks for the detail. I am checking the VPN router logs for lease expiration issues.',
        createdAt: new Date(Date.now() - 3600000 * 11),
      },
      {
        complaintId: complaint2._id,
        senderId: userJohn._id,
        message: 'Hi Brenda, I attached the duplicate invoice receipt.',
        createdAt: new Date(Date.now() - 3600000 * 35),
      },
      {
        complaintId: complaint2._id,
        senderId: agentBilling._id,
        message: 'Thanks John! Refund of $49.99 has been approved and issued back to your payment card.',
        createdAt: new Date(Date.now() - 3600000 * 6),
      },
    ];
    await ChatMessage.insertMany(chatMsgs);
    console.log('[Database Seeder] Created chat messages.');

    // 4. Create Feedback
    const feedback1 = new Feedback({
      complaintId: complaint2._id,
      userId: userJohn._id,
      rating: 5,
      comments: 'Super fast billing resolution! Brenda handled the duplicate charge refund seamlessly within 24 hours.',
    });
    await feedback1.save();
    console.log('[Database Seeder] Created feedback entries.');

    console.log('[Database Seeder] Database seeding completed successfully! 🎉');
  } catch (error) {
    console.error('[Database Seeder Error] Failed to seed database:', error);
    throw error;
  }
};

// If file run directly via node script: node src/seed.js
if (require.main === module) {
  const connectDB = require('./config/db');
  connectDB(true).then(async () => {
    await seedData();
    process.exit(0);
  }).catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = seedData;
