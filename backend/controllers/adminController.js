const User = require('../models/User');
const Vet = require('../models/Vet');
const Product = require('../models/Product');
const Pet = require('../models/Pet');
const Order = require('../models/Order');
const Appointment = require('../models/Appointment');
const PetInquiry = require('../models/PetInquiry');
const Service = require('../models/Service');
const ShadowBan = require('../models/ShadowBan');
const UserQuery = require('../models/UserQuery');
const Notification = require('../models/Notification');
const LostFound = require('../models/LostFound');
const AdoptionPet = require('../models/AdoptionPet');
const PetHealthRecord = require('../models/PetHealthRecord');
const VetChatSession = require('../models/VetChatSession');
const VetReview = require('../models/VetReview');
const Prescription = require('../models/Prescription');
const Booking = require('../models/Booking');

// Get admin dashboard stats
exports.getStats = async (req, res) => {
  try {
    const [totalVets, totalSellers, totalBuyers] = await Promise.all([
      User.countDocuments({ role: 'vet' }),
      User.countDocuments({ role: 'seller' }),
      User.countDocuments({ role: 'buyer' })
    ]);

    const totalUsers = totalVets + totalSellers + totalBuyers;

    res.json({
      totalVets,
      totalSellers,
      totalBuyers,
      totalUsers
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get analytics data for charts
exports.getAnalytics = async (req, res) => {
  try {
    const now = new Date();
    const threeMonthsAgo = new Date(now);
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

    // Get monthly user registrations
    const monthlyUsers = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: threeMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            role: '$role'
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

    // Get monthly orders
    const monthlyOrders = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: threeMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 },
          revenue: { $sum: '$total' }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

    // Get monthly appointments - use 'date' field instead of 'createdAt'
    const monthlyAppointments = await Appointment.aggregate([
      {
        $match: {
          date: { $gte: threeMonthsAgo, $exists: true, $ne: null }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' }
          },
          count: { $sum: 1 },
          revenue: { $sum: '$fee' }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

    // Get monthly inquiries
    const monthlyInquiries = await PetInquiry.aggregate([
      {
        $match: {
          createdAt: { $gte: threeMonthsAgo },
          status: 'completed'
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 },
          revenue: { $sum: '$price' }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

    // Get all completed inquiries for purchase category calculation
    const allInquiries = await PetInquiry.find({
      createdAt: { $gte: threeMonthsAgo },
      status: 'completed'
    }).select('orderType').lean();

    // Get category-wise breakdown (products)
    const categoryBreakdown = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    // Format data for frontend
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const last6Months = [];
    for (let i = 2; i >= 0; i--) {
      const date = new Date(now);
      date.setMonth(date.getMonth() - i);
      last6Months.push({
        label: `${monthNames[date.getMonth()]}`,
        year: date.getFullYear(),
        month: date.getMonth() + 1
      });
    }

    // Format user growth data
    const userGrowth = last6Months.map(period => {
      const buyers = monthlyUsers.find(u => 
        u._id.role === 'buyer' && 
        u._id.year === period.year && 
        u._id.month === period.month
      )?.count || 0;
      const sellers = monthlyUsers.find(u => 
        u._id.role === 'seller' && 
        u._id.year === period.year && 
        u._id.month === period.month
      )?.count || 0;
      const vets = monthlyUsers.find(u => 
        u._id.role === 'vet' && 
        u._id.year === period.year && 
        u._id.month === period.month
      )?.count || 0;
      
      return {
        ...period,
        buyers,
        sellers,
        vets,
        total: buyers + sellers + vets
      };
    });

    // Format orders data
    const ordersData = last6Months.map(period => {
      const order = monthlyOrders.find(o => 
        o._id.year === period.year && 
        o._id.month === period.month
      );
      return {
        ...period,
        count: order?.count || 0,
        revenue: order?.revenue || 0
      };
    });

    // Format appointments data
    const appointmentsData = last6Months.map(period => {
      const appointment = monthlyAppointments.find(a => 
        a._id.year === period.year && 
        a._id.month === period.month
      );
      return {
        ...period,
        count: appointment?.count || 0,
        revenue: appointment?.revenue || 0
      };
    });

    // Format inquiries data
    const inquiriesData = last6Months.map(period => {
      const inquiry = monthlyInquiries.find(i => 
        i._id.year === period.year && 
        i._id.month === period.month
      );
      return {
        ...period,
        count: inquiry?.count || 0,
        revenue: inquiry?.revenue || 0
      };
    });

    // Calculate total revenue per month
    const revenueData = last6Months.map(period => {
      const orderRev = ordersData.find(o => o.year === period.year && o.month === period.month)?.revenue || 0;
      const appointmentRev = appointmentsData.find(a => a.year === period.year && a.month === period.month)?.revenue || 0;
      const inquiryRev = inquiriesData.find(i => i.year === period.year && i.month === period.month)?.revenue || 0;
      return {
        ...period,
        revenue: orderRev + appointmentRev + inquiryRev
      };
    });

    // Calculate purchase by category (from orders and inquiries)
    const totalOrders = ordersData.reduce((sum, d) => sum + d.count, 0);
    const totalAppointments = appointmentsData.reduce((sum, d) => sum + d.count, 0);
    const productInquiries = allInquiries.filter(i => i.orderType === 'product').length;
    const petInquiries = allInquiries.filter(i => i.orderType === 'pet' || i.orderType === 'adoption').length;
    const serviceInquiries = allInquiries.filter(i => i.orderType === 'service').length;

    const purchaseByCategory = [
      {
        type: 'product',
        label: 'Products',
        value: totalOrders + productInquiries,
        unit: 'purchases'
      },
      {
        type: 'pet',
        label: 'Pets',
        value: petInquiries,
        unit: 'purchases'
      },
      {
        type: 'service',
        label: 'Services',
        value: serviceInquiries,
        unit: 'purchases'
      },
      {
        type: 'appointment',
        label: 'Appointments',
        value: totalAppointments,
        unit: 'purchases'
      }
    ].filter(item => item.value > 0);

    res.json({
      userGrowth,
      ordersData,
      appointmentsData,
      inquiriesData,
      revenueData,
      categoryBreakdown: categoryBreakdown.map(c => ({
        name: c._id || 'Uncategorized',
        count: c.count
      })),
      purchaseByCategory
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get all vets
exports.getVets = async (req, res) => {
  try {
    const vets = await Vet.find()
      .populate('user', 'name email isShadowBanned isActive')
      .sort({ createdAt: -1 });
    
    // Filter out vets with deleted/null users and ensure user data is populated
    const validVets = vets.filter(vet => {
      return vet.user && vet.user._id && vet.user.name;
    });
    
    res.json(validVets);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get all sellers
exports.getSellers = async (req, res) => {
  try {
    const sellers = await User.find({ role: 'seller' })
      .select('name email createdAt')
      .sort({ createdAt: -1 });

    // Add product, pet, and service counts
    const sellersWithCounts = await Promise.all(
      sellers.map(async (seller) => {
        const [productCount, petCount, serviceCount] = await Promise.all([
          Product.countDocuments({ seller: seller._id }),
          Pet.countDocuments({ listedBy: seller._id }),
          Service.countDocuments({ provider: seller._id })
        ]);
        return {
          ...seller.toObject(),
          productCount,
          petCount,
          serviceCount
        };
      })
    );

    res.json(sellersWithCounts);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get all buyers
exports.getBuyers = async (req, res) => {
  try {
    const buyers = await User.find({ role: 'buyer' })
      .select('name email createdAt')
      .sort({ createdAt: -1 });

    // Add order count and total spent
    const buyersWithStats = await Promise.all(
      buyers.map(async (buyer) => {
        const [orders, completedInquiries, appointments] = await Promise.all([
          Order.find({ buyer: buyer._id }),
          PetInquiry.find({ buyer: buyer._id, status: 'completed' }),
          Appointment.find({ user: buyer._id })
        ]);

        // Count all orders (not just completed ones)
        const orderCount = orders.length;
        
        // Calculate orders total - include all orders
        const ordersTotal = orders.reduce((sum, order) => sum + (order.total || 0), 0);
        
        // Calculate inquiries total - only completed ones
        const inquiriesTotal = completedInquiries.reduce((sum, inquiry) => {
          const price = inquiry.price || inquiry.pet?.price || inquiry.product?.price || inquiry.service?.price || 0;
          const quantity = inquiry.quantity || 1;
          return sum + (price * quantity);
        }, 0);

        // Get appointments total - include all appointments (not just completed)
        // Many appointments might not have status 'completed' but still have fees
        const appointmentsTotal = appointments.reduce((sum, apt) => sum + (apt.fee || 0), 0);

        const totalSpent = ordersTotal + inquiriesTotal + appointmentsTotal;

        return {
          ...buyer.toObject(),
          orderCount,
          totalSpent
        };
      })
    );

    res.json(buyersWithStats);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get all products
exports.getProducts = async (req, res) => {
  try {
    const query = {};
    // Support filtering by seller ID
    if (req.query.seller) {
      query.seller = req.query.seller;
    }
    
    const products = await Product.find(query)
      .populate('seller', 'name email')
      .sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get all pets
exports.getPets = async (req, res) => {
  try {
    const query = {};
    // Support filtering by listedBy (seller) ID
    if (req.query.listedBy) {
      query.listedBy = req.query.listedBy;
    }
    
    const pets = await Pet.find(query)
      .populate('listedBy', 'name email')
      .sort({ createdAt: -1 });
    res.json(pets);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get all services
exports.getServices = async (req, res) => {
  try {
    const query = {};
    // Support filtering by provider (seller) ID
    if (req.query.provider) {
      query.provider = req.query.provider;
    }
    
    const services = await Service.find(query)
      .populate('provider', 'name email')
      .sort({ createdAt: -1 });
    res.json(services);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get all orders
exports.getOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('buyer', 'name email')
      .populate('items.product', 'name')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get user details by ID
exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    let userData = user.toObject();

    // If user is a vet, get vet profile
    if (user.role === 'vet') {
      const vet = await Vet.findOne({ user: user._id }).populate('user', 'name email');
      if (vet) {
        userData.vetProfile = vet;
      }
    }

    // If user is a seller, get counts
    if (user.role === 'seller') {
      const [productCount, petCount, serviceCount] = await Promise.all([
        Product.countDocuments({ seller: user._id }),
        Pet.countDocuments({ listedBy: user._id }),
        Service.countDocuments({ provider: user._id })
      ]);
      userData.productCount = productCount;
      userData.petCount = petCount;
      userData.serviceCount = serviceCount;
    }

    // If user is a buyer, get stats
    if (user.role === 'buyer') {
      const [orders, completedInquiries, appointments] = await Promise.all([
        Order.find({ buyer: user._id }),
        PetInquiry.find({ buyer: user._id, status: 'completed' }),
        Appointment.find({ user: user._id })
      ]);

      const orderCount = orders.length;
      const ordersTotal = orders.reduce((sum, order) => sum + (order.total || 0), 0);
      const inquiriesTotal = completedInquiries.reduce((sum, inquiry) => {
        const price = inquiry.price || inquiry.pet?.price || inquiry.product?.price || inquiry.service?.price || 0;
        const quantity = inquiry.quantity || 1;
        return sum + (price * quantity);
      }, 0);
      const appointmentsTotal = appointments.reduce((sum, apt) => sum + (apt.fee || 0), 0);

      userData.orderCount = orderCount;
      userData.totalSpent = ordersTotal + inquiriesTotal + appointmentsTotal;
    }

    res.json(userData);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Update user by ID
exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, role: newRole, isActive } = req.body;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent admin from changing their own role or deactivating themselves
    if (req.user.id === id) {
      if (newRole && newRole !== user.role) {
        return res.status(400).json({ message: 'You cannot change your own role' });
      }
      if (isActive === false) {
        return res.status(400).json({ message: 'You cannot deactivate yourself' });
      }
    }

    // Update user fields
    if (name) user.name = name;
    if (email) user.email = email;
    if (newRole && ['buyer', 'seller', 'vet', 'admin'].includes(newRole)) {
      user.role = newRole;
    }
    if (typeof isActive === 'boolean') {
      user.isActive = isActive;
    }

    await user.save();

    // If vet profile exists and name changed, update vet profile too
    if (name && user.role === 'vet') {
      const vet = await Vet.findOne({ user: user._id });
      if (vet) {
        vet.fullName = name;
        await vet.save();
      }
    }

    const updatedUser = await User.findById(id).select('-password');
    const io = req.app.get('io');
    if (io) {
      io.emit('user-updated', { userId: id, user: updatedUser });
    }

    res.json(updatedUser);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Delete user by ID
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`[DELETE USER] Attempting to delete user: ${id}`);

    // Prevent admin from deleting themselves
    if (req.user.id === id) {
      console.log(`[DELETE USER] Admin tried to delete themselves: ${id}`);
      return res.status(400).json({ message: 'You cannot delete yourself' });
    }

    const user = await User.findById(id);
    if (!user) {
      console.log(`[DELETE USER] User not found: ${id}`);
      return res.status(404).json({ message: 'User not found' });
    }

    console.log(`[DELETE USER] Found user: ${user.name} (${user.email}) with role: ${user.role}`);

    // Helper function to safely delete with error handling
    const safeDelete = async (operation, description) => {
      try {
        const result = await operation();
        console.log(`[DELETE USER] Successfully deleted ${description}`);
        return result;
      } catch (err) {
        console.error(`[DELETE USER] Error deleting ${description}:`, err.message);
        // Don't throw - continue with other deletions
      }
    };

    // Delete all related data regardless of role (comprehensive cleanup)
    console.log(`[DELETE USER] Deleting common data for user: ${id}`);
    
    // Common data for all users
    await safeDelete(() => Notification.deleteMany({ 
      $or: [
        { recipient: user._id },
        { sender: user._id }
      ]
    }), 'notifications');
    
    await safeDelete(() => UserQuery.deleteMany({ user: user._id }), 'user queries');
    await safeDelete(() => ShadowBan.deleteMany({ user: user._id }), 'shadow bans');
    await safeDelete(() => LostFound.deleteMany({ createdBy: user._id }), 'lost/found entries');
    await safeDelete(() => AdoptionPet.deleteMany({ owner: user._id }), 'adoption pets');
    await safeDelete(() => PetHealthRecord.deleteMany({ owner: user._id }), 'pet health records (as owner)');
    await safeDelete(() => Booking.deleteMany({ 
      $or: [
        { user: user._id },
        { provider: user._id }
      ]
    }), 'bookings');
    
    // Role-specific deletions
    if (user.role === 'vet') {
      console.log(`[DELETE USER] Deleting vet-specific data for user: ${id}`);
      const vet = await Vet.findOne({ user: user._id });
      if (vet) {
        const vetId = vet._id;
        console.log(`[DELETE USER] Found vet profile: ${vetId}`);
        
        // Delete vet profile
        await safeDelete(() => Vet.findByIdAndDelete(vetId), 'vet profile');
        
        // Delete vet-related appointments
        await safeDelete(() => Appointment.deleteMany({ vet: vetId }), 'vet appointments');
        
        // Delete vet-related prescriptions
        await safeDelete(() => Prescription.deleteMany({ 
          $or: [
            { vet: vetId },
            { vetUser: user._id }
          ]
        }), 'vet prescriptions');
        
        // Delete vet-related reviews
        await safeDelete(() => VetReview.deleteMany({ vet: vetId }), 'vet reviews');
        
        // Delete vet-related chat sessions
        await safeDelete(() => VetChatSession.deleteMany({ 
          $or: [
            { vet: vetId },
            { vetUser: user._id }
          ]
        }), 'vet chat sessions');
        
        // Delete vet-related pet health records
        await safeDelete(() => PetHealthRecord.deleteMany({ vet: vetId }), 'pet health records (as vet)');
      } else {
        console.log(`[DELETE USER] No vet profile found for user: ${id}`);
      }
    } else if (user.role === 'seller') {
      console.log(`[DELETE USER] Deleting seller-specific data for user: ${id}`);
      
      // Delete seller's products
      await safeDelete(() => Product.deleteMany({ seller: user._id }), 'seller products');
      
      // Delete seller's pets
      await safeDelete(() => Pet.deleteMany({ listedBy: user._id }), 'seller pets');
      
      // Delete seller's services
      await safeDelete(() => Service.deleteMany({ provider: user._id }), 'seller services');
      
      // Delete seller's inquiries
      await safeDelete(() => PetInquiry.deleteMany({ seller: user._id }), 'seller inquiries');
      
      // Delete orders where seller is involved (in items array)
      await safeDelete(() => Order.deleteMany({ 'items.seller': user._id }), 'seller orders');
      
    } else if (user.role === 'buyer') {
      console.log(`[DELETE USER] Deleting buyer-specific data for user: ${id}`);
      
      // Delete buyer's orders
      await safeDelete(() => Order.deleteMany({ buyer: user._id }), 'buyer orders');
      
      // Delete buyer's inquiries
      await safeDelete(() => PetInquiry.deleteMany({ buyer: user._id }), 'buyer inquiries');
      
      // Delete buyer's appointments
      await safeDelete(() => Appointment.deleteMany({ user: user._id }), 'buyer appointments');
      
      // Delete buyer's reviews
      await safeDelete(() => VetReview.deleteMany({ buyer: user._id }), 'buyer reviews');
      
      // Delete buyer's chat sessions
      await safeDelete(() => VetChatSession.deleteMany({ client: user._id }), 'buyer chat sessions');
      
      // Delete buyer's prescriptions
      await safeDelete(() => Prescription.deleteMany({ client: user._id }), 'buyer prescriptions');
    }

    // Store user ID and role before deletion for socket event
    const userIdToNotify = id.toString();
    const userRole = user.role;

    console.log(`[DELETE USER] Deleting user record: ${id}`);
    // Delete the user - this should always succeed if we got this far
    const deletedUser = await User.findByIdAndDelete(id);
    
    if (!deletedUser) {
      console.error(`[DELETE USER] Failed to delete user record: ${id}`);
      return res.status(500).json({ message: 'Failed to delete user record' });
    }

    console.log(`[DELETE USER] User deleted successfully: ${id}`);

    // Emit socket event to force logout the deleted user if they are logged in
    try {
      const io = req.app.get('io');
      if (io) {
        console.log(`[DELETE USER] Emitting socket events for user: ${id}`);
        // Emit to all possible rooms the user might be in
        const rooms = [
          `user-${userIdToNotify}`,
          `${userRole}-${userIdToNotify}`
        ];
        
        rooms.forEach(room => {
          io.to(room).emit('account-deleted', { 
            message: 'Your account has been deleted by admin. You have been logged out.' 
          });
        });
        
        // Also broadcast to all sockets (fallback) - user might be in any room
        io.emit('account-deleted', { 
          userId: userIdToNotify,
          message: 'Your account has been deleted by admin. You have been logged out.' 
        });
        
        // Also emit general event
        io.emit('user-deleted', { userId: userIdToNotify });
        console.log(`[DELETE USER] Socket events emitted successfully`);
      }
    } catch (socketErr) {
      console.error(`[DELETE USER] Error emitting socket events:`, socketErr.message);
      // Don't fail the request if socket emit fails
    }

    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    console.error(`[DELETE USER] Error deleting user ${req.params.id}:`, err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Shadow ban user with issue
exports.shadowBanUser = async (req, res) => {
  try {
    const { userId, issueType, issueDescription } = req.body;

    if (!userId || !issueType || !issueDescription) {
      return res.status(400).json({ message: 'User ID, issue type, and description are required' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent admin from shadow banning themselves
    if (req.user.id === userId) {
      return res.status(400).json({ message: 'You cannot shadow ban yourself' });
    }

    // Create or update shadow ban
    let shadowBan = await ShadowBan.findOne({ user: userId });
    if (shadowBan) {
      shadowBan.issueType = issueType;
      shadowBan.issueDescription = issueDescription;
      shadowBan.isActive = true;
      shadowBan.bannedBy = req.user.id;
      shadowBan.resolvedAt = null;
      shadowBan.resolvedBy = null;
    } else {
      shadowBan = new ShadowBan({
        user: userId,
        bannedBy: req.user.id,
        issueType,
        issueDescription,
        isActive: true
      });
    }
    await shadowBan.save();

    // Update user
    user.isShadowBanned = true;
    user.isActive = false;
    await user.save();

    // Create notification for user
    const issueTypeLabels = {
      spam: 'Spam Activity',
      inappropriate_content: 'Inappropriate Content',
      fraud: 'Fraudulent Activity',
      violation_of_terms: 'Violation of Terms',
      other: 'Policy Violation'
    };

    const notification = new Notification({
      recipient: userId,
      sender: req.user.id,
      title: '⚠️ Profile Shadow Banned',
      message: `Your profile has been shadow banned due to: "${issueTypeLabels[issueType] || issueType}". Reason: ${issueDescription}. You are now invisible to other users. Please submit a resolution request if you believe this is a mistake.`,
      type: 'shadow_ban',
      data: {
        shadowBanId: shadowBan._id,
        issueType,
        issueDescription
      }
    });
    await notification.save();

    // Emit socket event
    const io = req.app.get('io');
    if (io) {
      io.to(`user-${userId}`).emit('new-notification', {
        id: notification._id,
        title: notification.title,
        message: notification.message,
        type: notification.type,
        data: notification.data,
        timestamp: notification.createdAt,
        read: false
      });
      io.emit('user-updated', { userId, user });
    }

    res.json({ message: 'User shadow banned successfully', shadowBan });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Remove shadow ban
exports.removeShadowBan = async (req, res) => {
  try {
    const { userId } = req.params;

    const shadowBan = await ShadowBan.findOne({ user: userId, isActive: true });
    if (!shadowBan) {
      return res.status(404).json({ message: 'Active shadow ban not found' });
    }

    shadowBan.isActive = false;
    shadowBan.resolvedAt = new Date();
    shadowBan.resolvedBy = req.user.id;
    await shadowBan.save();

    const user = await User.findById(userId);
    if (user) {
      user.isShadowBanned = false;
      user.isActive = true;
      await user.save();
    }

    // Create notification
    const notification = new Notification({
      recipient: userId,
      sender: req.user.id,
      title: '✅ Shadow Ban Removed',
      message: 'Your shadow ban has been removed. Your profile is now visible to other users again.',
      type: 'shadow_ban_removed',
      data: { shadowBanId: shadowBan._id }
    });
    await notification.save();

    const io = req.app.get('io');
    if (io) {
      io.to(`user-${userId}`).emit('new-notification', {
        id: notification._id,
        title: notification.title,
        message: notification.message,
        type: notification.type,
        data: notification.data,
        timestamp: notification.createdAt,
        read: false
      });
      io.emit('user-updated', { userId, user });
    }

    res.json({ message: 'Shadow ban removed successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get all user queries
exports.getUserQueries = async (req, res) => {
  try {
    const queries = await UserQuery.find()
      .populate('user', 'name email role')
      .populate('reviewedBy', 'name email')
      .populate('shadowBanId')
      .sort({ createdAt: -1 });
    res.json(queries);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Review user query
exports.reviewUserQuery = async (req, res) => {
  try {
    const { queryId } = req.params;
    const { status, adminResponse } = req.body;

    if (!['approved', 'rejected', 'under_review'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const query = await UserQuery.findById(queryId).populate('user');
    if (!query) {
      return res.status(404).json({ message: 'Query not found' });
    }

    query.status = status;
    query.reviewedBy = req.user.id;
    query.reviewedAt = new Date();
    if (adminResponse) {
      query.adminResponse = adminResponse;
    }

    await query.save();

    // Handle status-specific actions and notifications
    if (status === 'approved' && query.shadowBanId) {
      // If approved and has shadow ban, remove it
      const shadowBan = await ShadowBan.findById(query.shadowBanId);
      if (shadowBan && shadowBan.isActive) {
        shadowBan.isActive = false;
        shadowBan.resolvedAt = new Date();
        shadowBan.resolvedBy = req.user.id;
        await shadowBan.save();

        const user = await User.findById(query.user._id);
        if (user) {
          user.isShadowBanned = false;
          user.isActive = true;
          await user.save();
        }

        // Create notification for approval
        const notification = new Notification({
          recipient: query.user._id,
          sender: req.user.id,
          title: '✅ Issue Resolved - Shadow Ban Removed',
          message: adminResponse || 'Your issue resolution request has been approved. Your shadow ban has been removed and your profile is now visible again.',
          type: 'query_approved',
          data: { queryId: query._id }
        });
        await notification.save();

        const io = req.app.get('io');
        if (io) {
          io.to(`user-${query.user._id}`).emit('new-notification', {
            id: notification._id,
            title: notification.title,
            message: notification.message,
            type: notification.type,
            data: notification.data,
            timestamp: notification.createdAt,
            read: false
          });
          io.emit('user-updated', { userId: query.user._id, user });
        }
      }
    } else if (status === 'under_review') {
      // Create notification for under review status
      const notification = new Notification({
        recipient: query.user._id,
        sender: req.user.id,
        title: '🔄 Issue Resolution Request Under Review',
        message: adminResponse || 'Your issue resolution request is now under review. We will get back to you soon with an update.',
        type: 'query_under_review',
        data: { queryId: query._id }
      });
      await notification.save();

      const io = req.app.get('io');
      if (io) {
        io.to(`user-${query.user._id}`).emit('new-notification', {
          id: notification._id,
          title: notification.title,
          message: notification.message,
          type: notification.type,
          data: notification.data,
          timestamp: notification.createdAt,
          read: false
        });
      }
    } else if (status === 'rejected') {
      // Create notification for rejection
      const notification = new Notification({
        recipient: query.user._id,
        sender: req.user.id,
        title: '❌ Issue Resolution Request Rejected',
        message: adminResponse || 'Your issue resolution request has been reviewed and rejected. Please review our policies and contact support if you have further questions.',
        type: 'query_rejected',
        data: { queryId: query._id }
      });
      await notification.save();

      const io = req.app.get('io');
      if (io) {
        io.to(`user-${query.user._id}`).emit('new-notification', {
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

    res.json({ message: 'Query reviewed successfully', query });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Delete a single user query
exports.deleteUserQuery = async (req, res) => {
  try {
    const { queryId } = req.params;
    const query = await UserQuery.findById(queryId);
    
    if (!query) {
      return res.status(404).json({ message: 'Query not found' });
    }

    await UserQuery.findByIdAndDelete(queryId);

    res.json({ message: 'Query deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Delete all user queries
exports.deleteAllQueries = async (req, res) => {
  try {
    const result = await UserQuery.deleteMany({});
    
    res.json({ 
      message: 'All queries deleted successfully',
      deletedCount: result.deletedCount
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Delete appointment pets (pets created through appointments)
exports.deleteAppointmentPets = async (req, res) => {
  try {
    console.log('[DELETE APPOINTMENT PETS] Starting deletion...');
    
    const { petNames } = req.body; // Optional: array of specific pet names to delete
    
    let query;
    
    if (petNames && Array.isArray(petNames) && petNames.length > 0) {
      // Delete specific pets by name
      console.log(`[DELETE APPOINTMENT PETS] Deleting specific pets: ${petNames.join(', ')}`);
      query = { name: { $in: petNames } };
    } else {
      // Find all appointment pets
      // These are pets that:
      // 1. Have isAppointmentPet: true, OR
      // 2. Don't have price, no images, minimal description (likely appointment pets)
      query = {
        $or: [
          { isAppointmentPet: true },
          {
            // Pets with no price, no images, and minimal data
            $or: [
              { price: { $exists: false } },
              { price: null },
              { price: 0 }
            ],
            $or: [
              { images: { $exists: false } },
              { images: { $size: 0 } },
              { images: [] }
            ],
            $or: [
              { description: { $exists: false } },
              { description: '' },
              { description: null }
            ],
            // Exclude pets that have proper listing data
            $or: [
              { species: { $exists: false } },
              { species: '' },
              { species: null }
            ],
            $or: [
              { breed: { $exists: false } },
              { breed: '' },
              { breed: null }
            ]
          }
        ]
      };
    }
    
    const appointmentPets = await Pet.find(query).populate('listedBy', 'name email role');

    console.log(`[DELETE APPOINTMENT PETS] Found ${appointmentPets.length} appointment pets`);

    if (appointmentPets.length === 0) {
      return res.json({ 
        message: 'No appointment pets found to delete',
        deletedCount: 0
      });
    }

    // Log pets to be deleted
    appointmentPets.forEach(pet => {
      console.log(`[DELETE APPOINTMENT PETS] - ${pet.name} (ID: ${pet._id}, Owner: ${pet.listedBy?.name || 'Unknown'})`);
    });

    // Get pet IDs
    const petIds = appointmentPets.map(pet => pet._id);

    // Delete related health records first
    const healthRecordsResult = await PetHealthRecord.deleteMany({ 
      pet: { $in: petIds } 
    });
    console.log(`[DELETE APPOINTMENT PETS] Deleted ${healthRecordsResult.deletedCount} health records`);

    // Delete related inquiries
    const inquiriesResult = await PetInquiry.deleteMany({
      pet: { $in: petIds }
    });
    console.log(`[DELETE APPOINTMENT PETS] Deleted ${inquiriesResult.deletedCount} inquiries`);

    // Delete the pets
    const deleteResult = await Pet.deleteMany({ _id: { $in: petIds } });
    console.log(`[DELETE APPOINTMENT PETS] Deleted ${deleteResult.deletedCount} appointment pets successfully`);

    res.json({ 
      message: 'Appointment pets deleted successfully',
      deletedCount: deleteResult.deletedCount,
      deletedPets: appointmentPets.map(p => ({
        id: p._id,
        name: p.name,
        owner: p.listedBy?.name || 'Unknown'
      }))
    });
  } catch (err) {
    console.error('[DELETE APPOINTMENT PETS] Error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

