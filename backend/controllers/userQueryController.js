const UserQuery = require('../models/UserQuery');
const ShadowBan = require('../models/ShadowBan');
const Notification = require('../models/Notification');
const User = require('../models/User');

// Submit user query (for issue resolution)
exports.submitQuery = async (req, res) => {
  try {
    const { queryType, subject, message } = req.body;
    const userId = req.user.id;

    if (!queryType || !subject || !message) {
      return res.status(400).json({ message: 'Query type, subject, and message are required' });
    }

    // Check if user already has a pending query (prevent duplicate requests)
    const existingPendingQuery = await UserQuery.findOne({ 
      user: userId, 
      status: 'pending' 
    });
    
    if (existingPendingQuery) {
      return res.status(400).json({ 
        message: 'You already have a pending request. Please wait for admin response or contact support if needed.' 
      });
    }

    // Check if user has an active shadow ban
    const shadowBan = await ShadowBan.findOne({ user: userId, isActive: true });

    const query = new UserQuery({
      user: userId,
      queryType: queryType || 'issue_resolution',
      subject,
      message,
      shadowBanId: shadowBan ? shadowBan._id : null,
      status: 'pending'
    });
    await query.save();

    // Create notification for admin
    const admins = await User.find({ role: 'admin' });
    for (const admin of admins) {
      const notification = new Notification({
        recipient: admin._id,
        sender: userId,
        title: '📋 New User Query',
        message: `User ${req.user.name} has submitted a query: "${subject}"`,
        type: 'user_query',
        data: { queryId: query._id, userId }
      });
      await notification.save();

      const io = req.app.get('io');
      if (io) {
        io.to(`user-${admin._id}`).emit('new-notification', {
          id: notification._id,
          title: notification.title,
          message: notification.message,
          type: notification.type,
          data: notification.data,
          timestamp: notification.createdAt,
          read: false
        });
      }
    }

    res.status(201).json({ message: 'Query submitted successfully', query });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get user's own queries
exports.getMyQueries = async (req, res) => {
  try {
    const queries = await UserQuery.find({ user: req.user.id })
      .populate('reviewedBy', 'name email')
      .populate('shadowBanId')
      .sort({ createdAt: -1 });
    res.json(queries);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get user's shadow ban status
exports.getMyShadowBanStatus = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const shadowBan = await ShadowBan.findOne({ user: req.user.id, isActive: true })
      .populate('bannedBy', 'name email');

    res.json({
      isShadowBanned: user.isShadowBanned || false,
      shadowBan: shadowBan || null
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

