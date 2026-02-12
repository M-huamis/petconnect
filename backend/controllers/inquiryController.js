const PetInquiry = require('../models/PetInquiry');
const Product = require('../models/Product');
const Pet = require('../models/Pet');
const Notification = require('../models/Notification');
const User = require('../models/User');
const DashboardRecord = require('../models/DashboardRecord');

exports.createInquiry = async (req, res) => {
  try {
    const { petId, contactNumber, preferredTime, message, deliveryAddress, city, postalCode, country, deliveryInstructions, deliveryType, orderType } = req.body;

    if (!petId) {
      return res.status(400).json({ message: 'Item ID is required' });
    }

    console.log('Creating inquiry for petId:', petId, 'OrderType:', orderType || 'pet');

    const finalOrderType = orderType || 'pet';
    let item;
    let sellerId;
    
    // Find the item based on order type
    if (finalOrderType === 'product') {
      item = await Product.findById(petId);
      if (!item) {
        return res.status(404).json({ message: 'Product not found' });
      }
      sellerId = item.seller;
      
      // Update product stock when inquiry is created (reduce by quantity)
      const quantity = req.body.quantity || 1;
      if (item.stock < quantity) {
        return res.status(400).json({ message: 'Insufficient stock' });
      }
      item.stock -= quantity;
      // If stock depleted, mark product as archived
      if (item.stock <= 0) {
        item.status = 'archived';
      }
      await item.save();
      
      // Emit real-time update
      try {
        const io = req.app.get('io');
        if (io) {
          const populated = await Product.findById(item._id).populate('seller', 'name email').catch(() => null);
          if (populated) {
            io.emit('product-updated', populated);
            io.emit('products-updated');
          }
        }
      } catch (e) {
        // ignore emit errors
      }
    } else if (finalOrderType === 'pet' || finalOrderType === 'adoption') {
      item = await Pet.findById(petId);
      if (!item) {
        // Try Product model for backward compatibility
        const product = await Product.findById(petId);
        if (!product) {
          return res.status(404).json({ message: 'Pet/Product not found' });
        }
        item = product;
        sellerId = product.seller;
      } else {
        sellerId = item.listedBy;
      }
    } else if (finalOrderType === 'service') {
      const Service = require('../models/Service');
      item = await Service.findById(petId);
      if (!item) {
        return res.status(404).json({ message: 'Service not found' });
      }
      sellerId = item.provider;
    } else if (finalOrderType === 'lostfound') {
      const LostFound = require('../models/LostFound');
      item = await LostFound.findById(petId);
      if (!item) {
        return res.status(404).json({ message: 'Lost & Found entry not found' });
      }
      sellerId = item.createdBy;
    } else {
      return res.status(400).json({ message: 'Invalid order type' });
    }

    if (!sellerId) {
      return res.status(400).json({ message: 'Seller/provider information not found' });
    }

    // Create inquiry
    const quantity = req.body.quantity || 1;
    const inquiry = new PetInquiry({
      buyer: req.user.id,
      pet: petId,
      seller: sellerId,
      orderType: finalOrderType,
      contactNumber: contactNumber || '',
      preferredTime: preferredTime || '',
      message: message || '',
      deliveryAddress: deliveryAddress || '',
      city: city || '',
      postalCode: postalCode || '',
      country: country || 'Pakistan',
      deliveryInstructions: deliveryInstructions || '',
      deliveryType: deliveryType || 'delivery',
      quantity: quantity
    });
    await inquiry.save();

    // If this is a service inquiry, mark the slot as booked
    if (finalOrderType === 'service' && preferredTime) {
      try {
        const Service = require('../models/Service');
        const service = await Service.findById(petId);
        if (service) {
          const bookedSlots = service.bookedSlots || [];
          const availableSlots = service.availableSlots || [];
          
          // Try to find the matching slot from availableSlots by comparing formatted strings
          let matchingSlot = null;
          
          // First, try to parse preferredTime as a Date
          let parsedDate = new Date(preferredTime);
          if (!isNaN(parsedDate.getTime())) {
            // Try to find exact match in available slots (within 1 minute)
            matchingSlot = availableSlots.find(slot => {
              const slotTime = new Date(slot).getTime();
              const parsedTime = parsedDate.getTime();
              return Math.abs(slotTime - parsedTime) < 60000; // Within 1 minute
            });
            
            // If no exact match, try to find by formatted string comparison
            if (!matchingSlot) {
              const formattedPreferred = parsedDate.toLocaleString('en-US', {
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
                hour12: true
              });
              
              // Try to match by comparing formatted strings
              for (const slot of availableSlots) {
                const slotDate = new Date(slot);
                const formattedSlot = slotDate.toLocaleString('en-US', {
                  weekday: 'short',
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true
                });
                
                if (formattedSlot === formattedPreferred || formattedSlot === preferredTime) {
                  matchingSlot = slot;
                  break;
                }
              }
            }
          } else {
            // If direct parsing fails, try to match by formatted string
            for (const slot of availableSlots) {
              const slotDate = new Date(slot);
              const formattedSlot = slotDate.toLocaleString('en-US', {
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
                hour12: true
              });
              
              if (formattedSlot === preferredTime) {
                matchingSlot = slot;
                break;
              }
            }
          }

          // If we found a matching slot, mark it as booked
          if (matchingSlot) {
            const slotDate = new Date(matchingSlot);
            const slotTime = slotDate.getTime();
            
            // Check if slot is already booked
            const isAlreadyBooked = bookedSlots.some(slot => {
              const bookedTime = new Date(slot).getTime();
              return Math.abs(bookedTime - slotTime) < 60000; // Within 1 minute (same slot)
            });

            if (!isAlreadyBooked) {
              // Add to booked slots
              service.bookedSlots = [...bookedSlots, slotDate];
              await service.save();
              
              // Emit real-time update
              const io = req.app.get('io');
              if (io) {
                io.emit('services-updated');
              }
            }
          }
        }
      } catch (err) {
        console.error('Error marking service slot as booked:', err);
        // Don't fail inquiry creation if slot booking fails
      }
    }

    // Get buyer details for notification
    const buyer = await User.findById(req.user.id).select('name email profile');

    // Get item name based on type
    const itemName = item.name || item.petName || 'Item';

    // Create notification for buyer (confirming their inquiry was sent)
    const buyerNotification = new Notification({
      recipient: req.user.id,
      sender: req.user.id,
      title: 'Inquiry Sent Successfully',
      message: `Your inquiry for ${itemName} has been sent to the seller. They will contact you soon.`,
      type: 'pet_inquiry',
      data: {
        inquiryId: inquiry._id,
        petId: item._id,
        petName: itemName,
        orderType: finalOrderType,
        status: 'pending',
        createdAt: inquiry.createdAt
      }
    });
    await buyerNotification.save();

    // Determine delivery type message
    const deliveryTypeText = (deliveryType || 'delivery') === 'takeaway' ? 'pickup' : 'delivery';
    
    // Create appropriate message based on order type
    let sellerMessage = '';
    if (finalOrderType === 'adoption' || (item.type && item.type === 'adoption')) {
      sellerMessage = `${buyer.name} is interested in adopting ${itemName} (${deliveryTypeText})`;
    } else if (finalOrderType === 'service') {
      sellerMessage = `${buyer.name} is interested in booking ${itemName} service`;
    } else if (finalOrderType === 'lostfound') {
      sellerMessage = `${buyer.name} is interested in your ${item.type} ${itemName} post`;
    } else if (finalOrderType === 'product') {
      sellerMessage = `${buyer.name} is interested in purchasing ${itemName} (${deliveryTypeText})`;
    } else {
      sellerMessage = `${buyer.name} is interested in purchasing ${itemName} (${deliveryTypeText})`;
    }

    // Create notification for seller
    const notification = new Notification({
      recipient: sellerId,
      sender: req.user.id,
      title: `New ${finalOrderType === 'pet' ? 'Pet' : finalOrderType.charAt(0).toUpperCase() + finalOrderType.slice(1)} Inquiry`,
      message: sellerMessage,
      type: 'pet_inquiry',
      data: {
        inquiryId: inquiry._id,
        petId: item._id,
        petName: itemName,
        orderType: finalOrderType,
        deliveryType: deliveryType || 'delivery',
        buyer: {
          id: buyer._id,
          name: buyer.name,
          email: buyer.email,
          contactNumber: contactNumber || '',
          preferredTime: preferredTime || ''
        },
        message: message || '',
        deliveryAddress: deliveryAddress || '',
        city: city || '',
        postalCode: postalCode || '',
        country: country || 'Pakistan',
        deliveryInstructions: deliveryInstructions || ''
      }
    });
    await notification.save();

    // Send real-time notifications
    const io = req.app.get('io');
    if (io) {
      // Send notification to buyer (only to user- room, not buyer- room to avoid duplicates)
      const buyerNotificationData = {
        title: buyerNotification.title,
        message: buyerNotification.message,
        type: buyerNotification.type,
        data: buyerNotification.data,
        id: buyerNotification._id,
        timestamp: buyerNotification.createdAt
      };
      io.to(`user-${req.user.id}`).emit('new-notification', buyerNotificationData);

      // Send notification to seller (only to user- room, not seller- room to avoid duplicates)
      const sellerNotificationData = {
        title: notification.title,
        message: notification.message,
        type: notification.type,
        data: notification.data,
        id: notification._id,
        timestamp: notification.createdAt
      };
      io.to(`user-${sellerId}`).emit('new-notification', sellerNotificationData);
    }

    res.status(201).json({
      message: 'Inquiry sent successfully',
      inquiry: {
        id: inquiry._id,
        status: inquiry.status,
        createdAt: inquiry.createdAt
      }
    });
  } catch (err) {
    console.error('CREATE INQUIRY ERROR:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getMyInquiries = async (req, res) => {
  try {
    const inquiries = await PetInquiry.find({ buyer: req.user.id })
      .populate('pet', 'name images price petName')
      .populate('seller', 'name email')
      .sort({ createdAt: -1 })
      .lean();
    
    // Ensure price is properly attached for each inquiry
    const inquiriesWithPrice = await Promise.all(inquiries.map(async (inquiry) => {
      const orderType = inquiry.orderType || 'pet';
      let itemPrice = null;
      const petId = inquiry.pet?._id || inquiry.pet;
      
      // If pet is populated and has price, use it
      if (inquiry.pet && typeof inquiry.pet === 'object' && inquiry.pet.price != null) {
        itemPrice = inquiry.pet.price;
      } else if (petId) {
        // Otherwise, fetch the item to get price
        try {
          if (orderType === 'pet' || orderType === 'adoption') {
            const Pet = require('../models/Pet');
            const pet = await Pet.findById(petId).lean();
            if (pet) {
              itemPrice = pet.price;
              // Update the populated pet object
              if (inquiry.pet && typeof inquiry.pet === 'object') {
                inquiry.pet.price = pet.price;
              } else {
                inquiry.pet = { _id: pet._id, name: pet.name || pet.petName, price: pet.price, images: pet.images || [] };
              }
            }
          } else if (orderType === 'product') {
            const Product = require('../models/Product');
            const product = await Product.findById(petId).lean();
            if (product) {
              itemPrice = product.price;
              if (inquiry.pet && typeof inquiry.pet === 'object') {
                inquiry.pet.price = product.price;
              } else {
                inquiry.pet = { _id: product._id, name: product.name, price: product.price, images: product.images || [] };
              }
            }
          } else if (orderType === 'service') {
            const Service = require('../models/Service');
            const service = await Service.findById(petId).lean();
            if (service) {
              itemPrice = service.price;
              if (inquiry.pet && typeof inquiry.pet === 'object') {
                inquiry.pet.price = service.price;
              } else {
                inquiry.pet = { _id: service._id, name: service.name, price: service.price, images: service.images || [] };
              }
            }
          }
  } catch (err) {
          console.error('Error fetching item price for inquiry:', err);
        }
      }
      
      // Add price directly to inquiry for easier access
      if (itemPrice != null) {
        inquiry.price = itemPrice;
      }
      
      return inquiry;
    }));
    
    res.json(inquiriesWithPrice);
  } catch (err) {
    console.error('Error in getMyInquiries:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getSellerInquiries = async (req, res) => {
  try {
    const Order = require('../models/Order');
    const Booking = require('../models/Booking');
    const Service = require('../models/Service');
    const LostFound = require('../models/LostFound');
    
    // Get all inquiries (pet, product, service, adoption, lostfound)
    const inquiries = await PetInquiry.find({ seller: req.user.id })
      .populate('buyer', 'name email profile')
      .sort({ createdAt: -1 })
      .lean();

    // Get all orders where seller has items
    const orders = await Order.find({ 'items.seller': req.user.id })
      .populate('buyer', 'name email profile')
      .sort({ createdAt: -1 })
      .lean();

    // Get all bookings for services provided by seller
    const bookings = await Booking.find({ provider: req.user.id })
      .populate('user', 'name email profile')
      .populate('service', 'name price location')
      .sort({ createdAt: -1 })
      .lean();

    // Combine all inquiries, orders, and bookings into a unified format
    const allRequests = [];

    // Process inquiries
    for (const inquiry of inquiries) {
      let itemData = null;
      const itemId = inquiry.pet?.toString ? inquiry.pet.toString() : inquiry.pet;

      try {
        if (inquiry.orderType === 'product') {
          const product = await Product.findById(itemId).select('name images price category').lean();
          if (product) itemData = product;
        } else if (inquiry.orderType === 'pet' || inquiry.orderType === 'adoption') {
          let pet = await Pet.findById(itemId).select('name images price type breed').lean();
          if (!pet) {
            pet = await Product.findById(itemId).select('name images price category').lean();
          }
          if (pet) itemData = pet;
        } else if (inquiry.orderType === 'service') {
          const service = await Service.findById(itemId).select('name price location').lean();
          if (service) itemData = service;
        } else if (inquiry.orderType === 'lostfound') {
          const lostFound = await LostFound.findById(itemId).select('petName petType breed images type').lean();
          if (lostFound) {
            itemData = {
              name: lostFound.petName,
              images: lostFound.images || [],
              type: lostFound.type,
              petType: lostFound.petType,
              breed: lostFound.breed
            };
          }
        }
      } catch (err) {
        console.error('Error populating item:', err);
      }

      allRequests.push({
        _id: inquiry._id,
        type: 'inquiry',
        orderType: inquiry.orderType || 'pet',
        buyer: inquiry.buyer,
        seller: inquiry.seller, // Include seller field for dashboard calculations
        pet: itemData || { name: 'Item not found', images: [] },
        contactNumber: inquiry.contactNumber,
        preferredTime: inquiry.preferredTime,
        message: inquiry.message,
        deliveryAddress: inquiry.deliveryAddress,
        city: inquiry.city,
        postalCode: inquiry.postalCode,
        country: inquiry.country,
        deliveryInstructions: inquiry.deliveryInstructions,
        deliveryType: inquiry.deliveryType,
        status: inquiry.status,
        quantity: inquiry.quantity || 1,
        price: itemData?.price, // Also include price directly for easier access
        createdAt: inquiry.createdAt,
        updatedAt: inquiry.updatedAt
      });
    }

    // Process orders
    for (const order of orders) {
      const sellerItems = order.items.filter(item => {
        const sellerId = item.seller?.toString ? item.seller.toString() : item.seller;
        return sellerId === req.user.id.toString();
      });

      for (const item of sellerItems) {
        const product = await Product.findById(item.product).select('name images price category').lean();
        allRequests.push({
          _id: `${order._id}_${item.product}`,
          type: 'order',
          orderType: 'product',
          buyer: order.buyer,
          pet: product || { name: 'Product not found', images: [] },
          contactNumber: '',
          preferredTime: '',
          message: `Order for ${item.quantity}x ${product?.name || 'Product'}`,
          deliveryAddress: '',
          city: '',
          postalCode: '',
          country: '',
          deliveryInstructions: '',
          deliveryType: 'delivery',
          status: order.status === 'pending' ? 'pending' : order.status === 'delivered' ? 'completed' : order.status === 'cancelled' ? 'cancelled' : 'contacted',
          quantity: item.quantity,
          price: item.price,
          total: order.total,
          createdAt: order.createdAt,
          updatedAt: order.updatedAt
        });
      }
    }

    // Process bookings
    for (const booking of bookings) {
      allRequests.push({
        _id: booking._id,
        type: 'booking',
        orderType: 'service',
        buyer: booking.user,
        pet: booking.service ? {
          name: booking.service.name,
          price: booking.service.price,
          location: booking.service.location,
          images: []
        } : { name: 'Service not found', images: [] },
        contactNumber: '',
        preferredTime: booking.date ? new Date(booking.date).toLocaleString() : '',
        message: booking.notes || '',
        deliveryAddress: '',
        city: '',
        postalCode: '',
        country: '',
        deliveryInstructions: '',
        deliveryType: 'takeaway',
        status: booking.status === 'pending' ? 'pending' : booking.status === 'completed' ? 'completed' : booking.status === 'cancelled' ? 'cancelled' : 'contacted',
        serviceType: booking.serviceType,
        bookingDate: booking.date,
        createdAt: booking.createdAt,
        updatedAt: booking.updatedAt
      });
    }

    // Sort all requests by createdAt (newest first)
    allRequests.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json(allRequests);
  } catch (err) {
    console.error('GET SELLER INQUIRIES ERROR:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.deleteInquiry = async (req, res) => {
  try {
    const inquiryId = req.params.id;
    const userId = req.user.id;
    console.log('Deleting inquiry:', inquiryId, 'by user:', userId);
    
    // First, try to find the inquiry
    const inquiry = await PetInquiry.findById(inquiryId);
    
    if (!inquiry) {
      console.log('Inquiry not found:', inquiryId);
      return res.status(404).json({ message: 'Inquiry not found' });
    }

    console.log('Found inquiry:', {
      _id: inquiry._id.toString(),
      buyer: inquiry.buyer?.toString(),
      seller: inquiry.seller?.toString(),
      userId: userId.toString(),
      buyerMatch: inquiry.buyer?.toString() === userId.toString(),
      sellerMatch: inquiry.seller?.toString() === userId.toString(),
      status: inquiry.status
    });

    // Check if user is authorized (either buyer or seller)
    const isBuyer = inquiry.buyer?.toString() === userId.toString();
    const isSeller = inquiry.seller?.toString() === userId.toString();
    
    if (!isBuyer && !isSeller) {
      console.log('Unauthorized: User is neither buyer nor seller');
      return res.status(403).json({ message: 'You are not authorized to delete this inquiry' });
    }

    // Save dashboard record before deletion if inquiry is completed
    const inquiryStatus = (inquiry.status || '').toLowerCase();
    if (inquiryStatus === 'completed') {
      try {
        // Check if dashboard record already exists
        const existingRecord = await DashboardRecord.findOne({
          originalId: inquiryId,
          recordType: 'inquiry',
          userId: { $in: [inquiry.buyer, inquiry.seller] }
        });

        if (!existingRecord) {
          // Save record for buyer
          if (inquiry.buyer) {
            const buyer = await User.findById(inquiry.buyer);
            if (buyer) {
              await DashboardRecord.create({
                userId: inquiry.buyer,
                role: buyer.role || 'buyer',
                recordType: 'inquiry',
                originalId: inquiryId,
                status: inquiry.status,
                amount: inquiry.pet?.price || inquiry.price || 0,
                recordDate: inquiry.updatedAt || inquiry.createdAt || new Date(),
                data: {
                  petId: inquiry.pet,
                  seller: inquiry.seller,
                  status: inquiry.status,
                  orderType: inquiry.orderType,
                  quantity: inquiry.quantity,
                  price: inquiry.pet?.price || inquiry.price || 0
                }
              });
            }
          }

          // Save record for seller
          if (inquiry.seller) {
            const seller = await User.findById(inquiry.seller);
            if (seller) {
              await DashboardRecord.create({
                userId: inquiry.seller,
                role: seller.role || 'seller',
                recordType: 'inquiry',
                originalId: inquiryId,
                status: inquiry.status,
                amount: inquiry.pet?.price || inquiry.price || 0,
                recordDate: inquiry.updatedAt || inquiry.createdAt || new Date(),
                data: {
                  petId: inquiry.pet,
                  buyer: inquiry.buyer,
                  status: inquiry.status,
                  orderType: inquiry.orderType,
                  quantity: inquiry.quantity,
                  price: inquiry.pet?.price || inquiry.price || 0
                }
              });
            }
          }
        }
      } catch (err) {
        console.error('Error saving dashboard record:', err);
        // Continue with deletion even if dashboard record save fails
      }
    }

    await PetInquiry.findByIdAndDelete(inquiryId);
    console.log('Inquiry deleted successfully');
    
    // Emit real-time updates
    try {
      const io = req.app.get('io');
      if (io) {
        // Notify buyer
        io.to(`user-${inquiry.buyer}`).emit('inquiry-deleted', { inquiryId: inquiryId.toString() });
        // Notify seller
        io.to(`user-${inquiry.seller}`).emit('inquiry-deleted', { inquiryId: inquiryId.toString() });
        // General update
        io.emit('inquiries-updated');
      }
    } catch (emitErr) {
      console.error('Error emitting socket event:', emitErr);
    }
    
    res.json({ success: true, message: 'Inquiry deleted' });
  } catch (err) {
    console.error('Error deleting inquiry:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.cancelInquiryByBuyer = async (req, res) => {
  try {
    const inquiry = await PetInquiry.findOne({ _id: req.params.id, buyer: req.user.id });
    if (!inquiry) {
      return res.status(404).json({ message: 'Inquiry not found' });
    }

    if (inquiry.status === 'completed') {
      return res.status(400).json({ message: 'Completed inquiries cannot be cancelled' });
    }

    if (inquiry.status === 'cancelled') {
      const populated = await PetInquiry.findById(inquiry._id)
        .populate('pet', 'name images price')
        .populate('seller', 'name email')
        .populate('buyer', 'name email');
      return res.json({ success: true, inquiry: populated });
    }

    const orderType = inquiry.orderType || 'pet';
    const itemId = inquiry.pet?.toString ? inquiry.pet.toString() : inquiry.pet;
    const quantity = inquiry.quantity || 1;
    const io = req.app.get('io');

    let itemName = 'Request';
    let sellerId = inquiry.seller?.toString ? inquiry.seller.toString() : inquiry.seller;

    if (orderType === 'product') {
      const product = await Product.findById(itemId);
      if (product) {
        product.stock += quantity;
        if (product.stock > 0 && product.status === 'archived') {
          product.status = 'active';
        }
        await product.save();
        itemName = product.name || 'Product';

        if (io) {
          try {
            const populatedProduct = await Product.findById(product._id).populate('seller', 'name email');
            if (populatedProduct) {
              io.emit('product-updated', populatedProduct);
              io.emit('products-updated');
            }
          } catch (err) {
            console.error('Error emitting product updates on inquiry cancel:', err);
          }
        }
      }
    } else if (orderType === 'pet' || orderType === 'adoption') {
      const pet = await Pet.findById(itemId);
      if (pet) {
        itemName = pet.name || pet.petName || 'Pet';
        if (!sellerId && pet.listedBy) {
          sellerId = pet.listedBy.toString();
        }
      }
    } else if (orderType === 'service') {
      try {
        const Service = require('../models/Service');
        const service = await Service.findById(itemId);
        if (service) {
          itemName = service.name || 'Service';
          if (!sellerId && service.provider) {
            sellerId = service.provider.toString();
          }
          if (inquiry.preferredTime) {
            const bookedSlots = service.bookedSlots || [];
            const preferredTimeStr = inquiry.preferredTime;
            let matchingSlotTime = null;
            const parsedDate = new Date(preferredTimeStr);
            if (!isNaN(parsedDate.getTime())) {
              matchingSlotTime = parsedDate.getTime();
            } else {
              for (const slot of bookedSlots) {
                const slotDate = new Date(slot);
                const formattedSlot = slotDate.toLocaleString('en-US', {
                  weekday: 'short',
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true
                });
                if (formattedSlot === preferredTimeStr) {
                  matchingSlotTime = slotDate.getTime();
                  break;
                }
              }
            }

            if (matchingSlotTime) {
              service.bookedSlots = bookedSlots.filter(slot => {
                const slotTime = new Date(slot).getTime();
                return Math.abs(slotTime - matchingSlotTime) >= 60000;
              });
              await service.save();
              if (io) {
                io.emit('services-updated');
              }
            }
          }
        }
      } catch (err) {
        console.error('Error freeing service slot on buyer cancellation:', err);
      }
    } else if (orderType === 'lostfound') {
      try {
        const LostFound = require('../models/LostFound');
        const lostFound = await LostFound.findById(itemId);
        if (lostFound) {
          itemName = lostFound.title || lostFound.name || 'Lost & Found';
          if (!sellerId && lostFound.createdBy) {
            sellerId = lostFound.createdBy.toString();
          }
        }
      } catch (err) {
        console.error('Error loading lost & found for cancellation:', err);
      }
    }

    inquiry.status = 'cancelled';
    inquiry.cancelledBy = 'buyer'; // Buyer cancels via this endpoint
    await inquiry.save();

    const populatedInquiry = await PetInquiry.findById(inquiry._id)
      .populate('pet', 'name images price')
      .populate('seller', 'name email')
      .populate('buyer', 'name email');

    try {
      const buyerName = populatedInquiry?.buyer?.name || 'Buyer';
      const seller = populatedInquiry?.seller;

      // Notify seller about cancellation
      if (seller) {
        const sellerNotification = new Notification({
          recipient: seller._id,
          sender: req.user.id,
          title: 'Inquiry Cancelled',
          message: `${buyerName} cancelled their ${orderType} inquiry for ${itemName}.`,
          type: 'inquiry_update',
          data: {
            inquiryId: populatedInquiry._id,
            status: 'cancelled',
            orderType,
            itemName
          }
        });
        await sellerNotification.save();

        if (io) {
          io.to(`user-${seller._id}`).emit('new-notification', {
            title: sellerNotification.title,
            message: sellerNotification.message,
            type: sellerNotification.type,
            data: sellerNotification.data,
            id: sellerNotification._id,
            timestamp: sellerNotification.createdAt
          });
        }
      }

      // Optional confirmation notification for buyer
      const buyer = populatedInquiry?.buyer;
      if (buyer) {
        const buyerNotification = new Notification({
          recipient: buyer._id,
          sender: req.user.id,
          title: 'Inquiry Cancelled',
          message: `You cancelled your ${orderType} inquiry for ${itemName}.`,
          type: 'inquiry_update',
          data: {
            inquiryId: populatedInquiry._id,
            status: 'cancelled',
            orderType,
            itemName
          }
        });
        await buyerNotification.save();

        if (io) {
          io.to(`user-${buyer._id}`).emit('new-notification', {
            title: buyerNotification.title,
            message: buyerNotification.message,
            type: buyerNotification.type,
            data: buyerNotification.data,
            id: buyerNotification._id,
            timestamp: buyerNotification.createdAt
          });
        }
      }

      if (io) {
        io.to(`user-${req.user.id}`).emit('inquiry-status-updated', {
          inquiryId: populatedInquiry._id,
          status: 'cancelled',
          orderType
        });
        if (sellerId) {
          io.to(`seller-${sellerId}`).emit('inquiry-status-updated', {
            inquiryId: populatedInquiry._id,
            status: 'cancelled',
            orderType
          });
          io.to(`user-${sellerId}`).emit('inquiry-status-updated', {
            inquiryId: populatedInquiry._id,
            status: 'cancelled',
            orderType
          });
        }
      }
    } catch (err) {
      console.error('Error sending notifications for inquiry cancellation:', err);
    }

    res.json({ success: true, inquiry: populatedInquiry });
  } catch (err) {
    console.error('CANCEL INQUIRY ERROR:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.deleteCompletedInquiries = async (req, res) => {
  try {
    // Find all inquiries to be deleted
    const inquiriesToDelete = await PetInquiry.find({
      seller: req.user.id,
      status: { $in: ['completed', 'cancelled', 'contacted'] }
    });

    // Save dashboard records for completed inquiries before deletion
    for (const inquiry of inquiriesToDelete) {
      if (inquiry.status === 'completed') {
        try {
          const existingRecord = await DashboardRecord.findOne({
            originalId: inquiry._id,
            recordType: 'inquiry',
            userId: { $in: [inquiry.buyer, inquiry.seller] }
          });

          if (!existingRecord) {
            // Save record for buyer
            if (inquiry.buyer) {
              const buyer = await User.findById(inquiry.buyer);
              if (buyer) {
                await DashboardRecord.create({
                  userId: inquiry.buyer,
                  role: buyer.role || 'buyer',
                  recordType: 'inquiry',
                  originalId: inquiry._id,
                  status: inquiry.status,
                  amount: inquiry.pet?.price || inquiry.price || 0,
                  recordDate: inquiry.updatedAt || inquiry.createdAt || new Date(),
                  data: {
                    petId: inquiry.pet,
                    seller: inquiry.seller,
                    status: inquiry.status,
                    orderType: inquiry.orderType,
                    quantity: inquiry.quantity,
                    price: inquiry.pet?.price || inquiry.price || 0
                  }
                });
              }
            }

            // Save record for seller
            if (inquiry.seller) {
              const seller = await User.findById(inquiry.seller);
              if (seller) {
                await DashboardRecord.create({
                  userId: inquiry.seller,
                  role: seller.role || 'seller',
                  recordType: 'inquiry',
                  originalId: inquiry._id,
                  status: inquiry.status,
                  amount: inquiry.pet?.price || inquiry.price || 0,
                  recordDate: inquiry.updatedAt || inquiry.createdAt || new Date(),
                  data: {
                    petId: inquiry.pet,
                    buyer: inquiry.buyer,
                    status: inquiry.status,
                    orderType: inquiry.orderType,
                    quantity: inquiry.quantity,
                    price: inquiry.pet?.price || inquiry.price || 0
                  }
                });
              }
            }
          }
        } catch (err) {
          console.error('Error saving dashboard record before bulk delete:', err);
          // Continue with deletion even if dashboard record save fails
        }
      }
    }

    // Delete all non-pending inquiries (completed, cancelled, contacted)
    const result = await PetInquiry.deleteMany({
      seller: req.user.id,
      status: { $in: ['completed', 'cancelled', 'contacted'] }
    });
    
    res.json({ success: true, deletedCount: result.deletedCount });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.resetAllOrders = async (req, res) => {
  try {
    const Order = require('../models/Order');
    const Booking = require('../models/Booking');
    
    // Delete all inquiries for this seller
    const inquiriesResult = await PetInquiry.deleteMany({ seller: req.user.id });
    
    // Delete all orders where this seller has items
    const ordersResult = await Order.deleteMany({ 'items.seller': req.user.id });
    
    // Delete all bookings for services provided by this seller
    const bookingsResult = await Booking.deleteMany({ provider: req.user.id });
    
    res.json({ 
      success: true, 
      message: 'All orders, inquiries, and bookings have been reset',
      deletedCounts: {
        inquiries: inquiriesResult.deletedCount,
        orders: ordersResult.deletedCount,
        bookings: bookingsResult.deletedCount
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.updateInquiryStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    // Validate status
    const validStatuses = ['pending', 'contacted', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status. Must be one of: pending, contacted, completed, cancelled' });
    }

    // Find and update inquiry
    const inquiry = await PetInquiry.findOne({ _id: req.params.id, seller: req.user.id });

    if (!inquiry) {
      return res.status(404).json({ message: 'Inquiry not found or unauthorized' });
    }

    // Update status
    inquiry.status = status;
    // If seller (vet) is cancelling, mark it
    if (status === 'cancelled') {
      inquiry.cancelledBy = 'seller'; // Seller/vet cancels via this endpoint
    }
    await inquiry.save();

    // Handle cancelled status for services - free up the booked slot
    // Also handle product stock restoration when product inquiries are cancelled
    if (status === 'cancelled') {
      try {
        const itemId = inquiry.pet.toString ? inquiry.pet.toString() : inquiry.pet;
        const orderType = inquiry.orderType || 'pet';
        
        // Restore product stock when product inquiry is cancelled
        if (orderType === 'product') {
          const Product = require('../models/Product');
          const product = await Product.findById(itemId);
          
          if (product) {
            const quantity = inquiry.quantity || 1;
            product.stock += quantity;
            
            // If stock was archived and now has stock, reactivate it
            if (product.stock > 0 && product.status === 'archived') {
              product.status = 'active';
            }
            
            await product.save();
            
            // Emit real-time update for products
            const io = req.app.get('io');
            if (io) {
              try {
                const populatedProduct = await Product.findById(product._id).populate('seller', 'name email');
                if (populatedProduct) {
                  io.emit('product-updated', populatedProduct);
                  io.emit('products-updated');
                }
              } catch (err) {
                console.error('Error emitting product updates on inquiry cancel:', err);
              }
            }
          }
        } else if (orderType === 'service' && inquiry.preferredTime) {
          const Service = require('../models/Service');
          const service = await Service.findById(itemId);
          
          if (service) {
            const bookedSlots = service.bookedSlots || [];
            const preferredTimeStr = inquiry.preferredTime;
            
            // Try to parse and find matching slot
            let parsedDate = new Date(preferredTimeStr);
            let matchingSlotTime = null;
            
            if (!isNaN(parsedDate.getTime())) {
              matchingSlotTime = parsedDate.getTime();
            } else {
              // Try to match by formatted string comparison
              for (const slot of bookedSlots) {
                const slotDate = new Date(slot);
                const formattedSlot = slotDate.toLocaleString('en-US', {
                  weekday: 'short',
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true
                });
                
                if (formattedSlot === preferredTimeStr) {
                  matchingSlotTime = slotDate.getTime();
                  break;
                }
              }
            }
            
            if (matchingSlotTime) {
              // Remove the slot that matches the preferredTime (within 1 minute tolerance)
              service.bookedSlots = bookedSlots.filter(slot => {
                const slotTime = new Date(slot).getTime();
                return Math.abs(slotTime - matchingSlotTime) >= 60000; // Keep slots that don't match
              });
              
              await service.save();
              
              // Emit real-time update for services
              const io = req.app.get('io');
              if (io) {
                io.emit('services-updated');
              }
            }
          }
        }
      } catch (err) {
        console.error('Error handling cancellation (service slot or product stock):', err);
        // Don't fail the inquiry update if slot freeing or stock restoration fails
      }
    }

    // If inquiry is completed, save dashboard record and update item status
    if (status === 'completed') {
      try {
        // Save dashboard record for buyer and seller
        const existingRecord = await DashboardRecord.findOne({
          originalId: inquiry._id,
          recordType: 'inquiry'
        });

        if (!existingRecord) {
          // Save record for buyer
          if (inquiry.buyer) {
            const buyer = await User.findById(inquiry.buyer);
            if (buyer) {
              await DashboardRecord.create({
                userId: inquiry.buyer,
                role: buyer.role || 'buyer',
                recordType: 'inquiry',
                originalId: inquiry._id,
                status: 'completed',
                amount: inquiry.pet?.price || inquiry.price || 0,
                recordDate: new Date(),
                data: {
                  petId: inquiry.pet,
                  seller: inquiry.seller,
                  status: 'completed',
                  orderType: inquiry.orderType,
                  quantity: inquiry.quantity,
                  price: inquiry.pet?.price || inquiry.price || 0
                }
              });
            }
          }

          // Save record for seller
          if (inquiry.seller) {
            const seller = await User.findById(inquiry.seller);
            if (seller) {
              await DashboardRecord.create({
                userId: inquiry.seller,
                role: seller.role || 'seller',
                recordType: 'inquiry',
                originalId: inquiry._id,
                status: 'completed',
                amount: inquiry.pet?.price || inquiry.price || 0,
                recordDate: new Date(),
                data: {
                  petId: inquiry.pet,
                  buyer: inquiry.buyer,
                  status: 'completed',
                  orderType: inquiry.orderType,
                  quantity: inquiry.quantity,
                  price: inquiry.pet?.price || inquiry.price || 0
                }
              });
            }
          }
        }
      } catch (err) {
        console.error('Error saving dashboard record on completion:', err);
        // Continue even if dashboard record save fails
      }

      try {
        const itemId = inquiry.pet.toString ? inquiry.pet.toString() : inquiry.pet;
        const orderType = inquiry.orderType || 'pet';
        
        if (orderType === 'pet' || orderType === 'adoption') {
          let pet = await Pet.findById(itemId);
          
          if (!pet) {
            // Try Product model for backward compatibility
            const Product = require('../models/Product');
            pet = await Product.findById(itemId);
          }
          
          if (pet) {
            // Update pet status based on type
            if (pet.type === 'sale') {
              pet.status = 'sold';
            } else if (pet.type === 'adoption') {
              pet.status = 'adopted';
            }
            await pet.save();
            
            // Emit real-time update
            const io = req.app.get('io');
            if (io) {
              const populated = await Pet.findById(pet._id).populate('listedBy', 'name role').catch(() => null);
              if (populated) {
                io.emit('pet-updated', populated);
                io.emit('pets-updated');
              }
            }
          }
        } else if (orderType === 'product') {
          // For products, mark as sold/archived when inquiry is completed
          const product = await Product.findById(itemId);
          if (product) {
            // Update product stock or status if needed
            // Note: Stock is already managed when orders are created, but we can mark as archived if needed
            if (product.stock <= 0) {
              product.status = 'archived';
              await product.save();
            }
            
            // Emit real-time update
            const io = req.app.get('io');
            if (io) {
              const populated = await Product.findById(product._id).populate('seller', 'name email').catch(() => null);
              if (populated) {
                io.emit('product-updated', populated);
                io.emit('products-updated');
              }
            }
          }
        } else if (orderType === 'service') {
          // For services, when completed, free up the slot so it can be booked again
          const Service = require('../models/Service');
          const service = await Service.findById(itemId);
          
          if (service && inquiry.preferredTime) {
            try {
              const bookedSlots = service.bookedSlots || [];
              const preferredTimeStr = inquiry.preferredTime;
              
              // Try to parse and find matching slot
              let parsedDate = new Date(preferredTimeStr);
              let matchingSlotTime = null;
              
              if (!isNaN(parsedDate.getTime())) {
                matchingSlotTime = parsedDate.getTime();
              } else {
                // Try to match by formatted string comparison
                for (const slot of bookedSlots) {
                  const slotDate = new Date(slot);
                  const formattedSlot = slotDate.toLocaleString('en-US', {
                    weekday: 'short',
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                    hour12: true
                  });
                  
                  if (formattedSlot === preferredTimeStr) {
                    matchingSlotTime = slotDate.getTime();
                    break;
                  }
                }
              }
              
              if (matchingSlotTime) {
                // Remove the slot from bookedSlots (free it up for future bookings)
                service.bookedSlots = bookedSlots.filter(slot => {
                  const slotTime = new Date(slot).getTime();
                  return Math.abs(slotTime - matchingSlotTime) >= 60000; // Keep slots that don't match
                });
                
                await service.save();
                
                // Emit real-time update for services
                const io = req.app.get('io');
                if (io) {
                  io.emit('services-updated');
                }
              }
            } catch (err) {
              console.error('Error freeing service slot on completion:', err);
              // Don't fail the inquiry update if slot freeing fails
            }
          }
        }
        // For lostfound, mark as resolved when inquiry is completed
        if (orderType === 'lostfound' && status === 'completed') {
          try {
            const LostFound = require('../models/LostFound');
            const lostFoundEntry = await LostFound.findById(itemId);
            if (lostFoundEntry) {
              lostFoundEntry.status = 'resolved';
              await lostFoundEntry.save();
              
              // Emit real-time update for lost/found entries
              const io = req.app.get('io');
              if (io) {
                io.emit('lostfound-updated');
              }
            }
          } catch (err) {
            console.error('Error updating lost/found entry status:', err);
            // Don't fail the inquiry update if lost/found update fails
          }
        }
        // For products, we don't update status
      } catch (err) {
        console.error('Error updating item status:', err);
        // Don't fail the inquiry update if item update fails
      }
    }

    // Populate buyer
    await inquiry.populate('buyer', 'name email');
    
    if (!inquiry.buyer) {
      console.error('Inquiry buyer not found:', inquiry.buyer);
      return res.status(500).json({ message: 'Failed to load buyer details' });
    }

    // Find the item based on orderType (same logic as in createInquiry)
    const itemId = inquiry.pet.toString ? inquiry.pet.toString() : inquiry.pet;
    let item = null;
    let itemName = 'Item';
    
    const orderType = inquiry.orderType || 'pet';
    
    try {
      if (orderType === 'product') {
        const Product = require('../models/Product');
        item = await Product.findById(itemId);
        if (item) itemName = item.name;
      } else if (orderType === 'pet' || orderType === 'adoption') {
        item = await Pet.findById(itemId);
        if (!item) {
          const Product = require('../models/Product');
          item = await Product.findById(itemId);
        }
        if (item) itemName = item.name || item.petName;
      } else if (orderType === 'service') {
        const Service = require('../models/Service');
        item = await Service.findById(itemId);
        if (item) itemName = item.name;
      } else if (orderType === 'lostfound') {
        const LostFound = require('../models/LostFound');
        item = await LostFound.findById(itemId);
        if (item) itemName = item.petName || 'Lost & Found Pet';
      }
    } catch (err) {
      console.error('Error finding item:', err);
    }
    
    if (!item) {
      console.error('Item not found with ID:', itemId, 'OrderType:', orderType, 'Type:', typeof inquiry.pet);
      return res.status(500).json({ 
        message: `Failed to load ${orderType} details. ID: ${itemId}` 
      });
    }

    // Get seller details for notification message
    const seller = await User.findById(req.user.id).select('name');

    // Create notification for buyer
    const notification = new Notification({
      recipient: inquiry.buyer._id,
      sender: req.user.id,
      title: 'Inquiry Status Updated',
      message: `Seller ${seller?.name || 'Seller'} has updated your inquiry for ${itemName} to "${status}"`,
      type: 'inquiry_update',
      data: {
        inquiryId: inquiry._id,
        petId: item._id,
        petName: itemName,
        orderType: orderType,
        status,
        sellerName: seller?.name || 'Seller',
        updatedAt: new Date()
      }
    });
    await notification.save();

    // Send real-time notification
    const io = req.app.get('io');
    if (io) {
      const notificationData = {
        title: notification.title,
        message: notification.message,
        type: notification.type,
        data: notification.data,
        id: notification._id,
        timestamp: notification.createdAt
      };
      // Send only to user- room to avoid duplicates
      io.to(`user-${inquiry.buyer._id}`).emit('new-notification', notificationData);
      
      // Emit inquiry status update to buyer (especially important when status is 'completed')
      // This ensures buyer's total spent updates immediately
      // Include petId/itemId so frontend can remove items from cart
      const itemIdForEvent = item._id ? item._id.toString() : itemId;
      io.to(`user-${inquiry.buyer._id}`).emit('inquiry-status-updated', {
        inquiryId: inquiry._id,
        status: status,
        orderType: orderType,
        itemId: itemIdForEvent, // Add itemId for cart cleanup
        updatedAt: new Date()
      });
      
      // Emit to seller to refresh their dashboard (especially important when status is 'completed')
      // This ensures revenue and sales update immediately
      io.to(`user-${req.user.id}`).emit('inquiry-status-updated', {
        inquiryId: inquiry._id,
        status: status,
        orderType: orderType,
        updatedAt: new Date()
      });
      io.to(`seller-${req.user.id}`).emit('inquiry-status-updated', {
        inquiryId: inquiry._id,
        status: status,
        orderType: orderType,
        updatedAt: new Date()
      });
      // Also emit a general event for seller inquiries update
      io.emit('seller-inquiries-updated');
    }

    // Return updated inquiry with populated fields
    // Manually attach item data since it could be from different models
    const updatedInquiry = await PetInquiry.findById(inquiry._id)
      .populate('buyer', 'name email profile')
      .lean(); // Use lean() to get plain object
    
    // Add type and orderType fields to match the format expected by frontend
    updatedInquiry.type = 'inquiry';
    updatedInquiry.orderType = orderType;
    
    // Manually attach item data based on orderType
    if (orderType === 'product') {
      updatedInquiry.pet = {
        _id: item._id,
        name: item.name,
        images: item.images || [],
        price: item.price,
        category: item.category || ''
      };
    } else if (orderType === 'pet' || orderType === 'adoption') {
      updatedInquiry.pet = {
        _id: item._id,
        name: item.name || item.petName,
        images: item.images || [],
        price: item.price,
        breed: item.breed || '',
        age: item.age || '',
        gender: item.gender || '',
        type: item.type || orderType
      };
    } else if (orderType === 'service') {
      updatedInquiry.pet = {
        _id: item._id,
        name: item.name,
        images: item.images || [],
        price: item.price,
        location: item.location || ''
      };
    } else if (orderType === 'lostfound') {
      updatedInquiry.pet = {
        _id: item._id,
        name: item.petName,
        images: item.images || [],
        type: item.type || '',
        petType: item.petType || '',
        breed: item.breed || ''
      };
    }

    res.json(updatedInquiry);
  } catch (err) {
    console.error('UPDATE INQUIRY STATUS ERROR:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};