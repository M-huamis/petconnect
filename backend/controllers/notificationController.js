const Notification = require('../models/Notification');

exports.getNotifications = async (req, res) => {
  try {
    const recipient = req.user.id;
    // Get total unread count (all notifications, not just 6)
    const totalUnreadCount = await Notification.countDocuments({ recipient, read: false });
    // Only return the last 6 notifications for display
    const notifications = await Notification.find({ recipient }).sort({ createdAt: -1 }).limit(6);
    res.json({
      notifications,
      totalUnreadCount
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    const recipient = req.user.id;
    const { id } = req.params; // optional notification id
    
    // Check if this is a mark-all-read request (path is /mark-all-read)
    if (req.path.includes('mark-all-read') || !id) {
      // mark all
      await Notification.updateMany({ recipient, read: false }, { read: true });
      return res.json({ success: true });
    }
    
    // Mark single notification as read
    if (id) {
      const n = await Notification.findOneAndUpdate({ _id: id, recipient }, { read: true }, { new: true });
      if (!n) {
        return res.status(404).json({ message: 'Notification not found' });
      }
      return res.json(n);
    }
    
    res.status(400).json({ message: 'Invalid request' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.deleteNotification = async (req, res) => {
  try {
    const recipient = req.user.id;
    const { id } = req.params;
    
    // Only allow deletion of completed order/inquiry notifications or old notifications
    const notification = await Notification.findOne({ _id: id, recipient });
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }
    
    // Check if it's a completed order/inquiry or allow deletion of any notification older than 30 days
    const isOld = notification.createdAt && (new Date() - new Date(notification.createdAt)) > 30 * 24 * 60 * 60 * 1000;
    const isCompleted = notification.data?.status === 'completed' || 
                       notification.data?.status === 'delivered' ||
                       notification.type === 'order_placed';
    
    if (!isCompleted && !isOld) {
      return res.status(400).json({ message: 'Can only delete completed orders/inquiries or notifications older than 30 days' });
    }
    
    await Notification.findByIdAndDelete(id);
    res.json({ success: true, message: 'Notification deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.deleteCompletedNotifications = async (req, res) => {
  try {
    const recipient = req.user.id;
    
    // Delete all completed order/inquiry notifications
    const result = await Notification.deleteMany({
      recipient,
      $or: [
        { 'data.status': { $in: ['completed', 'delivered'] } },
        { type: 'order_placed' }
      ]
    });
    
    res.json({ success: true, deletedCount: result.deletedCount });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
