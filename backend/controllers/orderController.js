const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

exports.createOrder = async (req, res) => {
  try {
    const { items } = req.body; // [{ productId, quantity }]
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'No items provided' });
    }

    const fullItems = [];
    let total = 0;

    for (const it of items) {
      const product = await Product.findById(it.productId);
      if (!product) return res.status(404).json({ message: 'Product not found' });
      if (product.stock < it.quantity) return res.status(400).json({ message: 'Insufficient stock' });
      const price = product.price;
      fullItems.push({ product: product._id, quantity: it.quantity, price, seller: product.seller });
      total += price * it.quantity;
      // Adjust stock
      product.stock -= it.quantity;
      // If stock depleted, mark product as archived
      if (product.stock <= 0) {
        product.status = 'archived';
      }
      await product.save();
      // Emit product update for real-time clients
      try {
        const io = req.app.get('io');
        if (io) {
          const populated = await Product.findById(product._id).populate('seller', 'name email');
          io.emit('product-updated', populated);
          io.emit('products-updated');
        }
      } catch (e) {
        // ignore emit errors
      }
    }

    const order = new Order({ buyer: req.user.id, items: fullItems, total, status: 'paid' });
    await order.save();

    // Emit real-time notifications to buyer and involved sellers (if socket.io is available)
    try {
      const io = req.app.get('io');
      if (io) {
        // Fetch buyer info for friendly messages
        let buyerName = req.user.name || null;
        try {
          const buyer = await User.findById(req.user.id).select('name');
          if (buyer) buyerName = buyer.name;
        } catch (e) {
          // ignore
        }

            // Persist and notify buyer
            const Notification = require('../models/Notification');
            const orderTotal = fullItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            const buyerNotification = new Notification({
              recipient: req.user.id,
              title: 'Order Placed Successfully',
              message: `Your order for ${fullItems.length} item(s) totaling $${orderTotal.toFixed(2)} has been placed successfully.`,
              type: 'order_placed',
              data: { 
                orderId: order._id,
                total: orderTotal,
                itemCount: fullItems.length,
                items: fullItems.map(item => ({
                  productId: item.product,
                  quantity: item.quantity,
                  price: item.price
                }))
              }
            });
            await buyerNotification.save();
            
            // Emit to buyer's socket
            io.to(`user-${req.user.id}`).emit('new-notification', {
              title: buyerNotification.title,
              message: buyerNotification.message,
              type: buyerNotification.type,
              data: buyerNotification.data,
              id: buyerNotification._id,
              timestamp: buyerNotification.createdAt
            });

        // Group items by seller and notify each seller about their portion
        const itemsBySeller = fullItems.reduce((acc, item) => {
          const sid = item.seller.toString();
          if (!acc[sid]) acc[sid] = [];
          acc[sid].push({ product: item.product, quantity: item.quantity, price: item.price });
          return acc;
        }, {});

        // Fetch buyer full details once
        let buyerDetails = { id: req.user.id, name: buyerName };
        try {
          const fullBuyer = await User.findById(req.user.id).select('name email profile');
          if (fullBuyer) buyerDetails = { id: fullBuyer._id, name: fullBuyer.name, email: fullBuyer.email, profile: fullBuyer.profile };
        } catch (e) {
          // ignore
        }

        for (const sellerId of Object.keys(itemsBySeller)) {
          // include buyer details in notification data so seller can see buyer contact/info
          // Calculate total for this seller's items
          const sellerTotal = itemsBySeller[sellerId].reduce((sum, item) => sum + (item.price * item.quantity), 0);
          
          const sellerNotification = new Notification({
            recipient: sellerId,
            sender: req.user.id, // Add buyer as sender
            title: 'New Order Received!',
            message: `${buyerName ? buyerName : 'A buyer'} placed an order for ${itemsBySeller[sellerId].length} item(s) totaling $${sellerTotal.toFixed(2)}.`,
            type: 'new_order',
            data: { 
              orderId: order._id, 
              items: itemsBySeller[sellerId], 
              buyer: buyerDetails,
              total: sellerTotal,
              itemCount: itemsBySeller[sellerId].length,
              orderDate: new Date()
            }
          });
          await sellerNotification.save();

          // Emit to seller (only user- room to avoid duplicates)
          const payload = {
            title: sellerNotification.title,
            message: sellerNotification.message,
            type: sellerNotification.type,
            data: sellerNotification.data,
            id: sellerNotification._id,
            timestamp: sellerNotification.createdAt
          };
          io.to(`user-${sellerId}`).emit('new-notification', payload);
        }
      }
    } catch (e) {
      // avoid failing the request if notification emit fails
      console.error('Failed to emit order notifications', e.message);
    }

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ buyer: req.user.id }).populate('items.product');
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getSellerOrders = async (req, res) => {
  try {
    const sellerId = req.user.id;
    const orders = await Order.find({ 'items.seller': sellerId })
      .populate('items.product')
      .populate('buyer', 'name email profile')
      .sort({ createdAt: -1 });

    // Calculate seller-specific totals and format response
    const formattedOrders = orders.map(order => {
      const sellerItems = order.items.filter(item => item.seller.toString() === sellerId);
      const sellerTotal = sellerItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      
      return {
        orderId: order._id,
        orderDate: order.createdAt,
        buyer: order.buyer,
        status: order.status,
        items: sellerItems,
        itemCount: sellerItems.length,
        total: sellerTotal
      };
    });

    // Emit real-time update to seller's socket
    const io = req.app.get('io');
    if (io) {
      io.to(`seller-${sellerId}`).emit('seller-orders-updated', formattedOrders);
    }

    res.json(formattedOrders);
  } catch (err) {
    console.error('GET SELLER ORDERS ERROR:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, buyer: req.user.id }).populate('items.product');
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.status === 'cancelled') {
      return res.status(400).json({ message: 'Order already cancelled' });
    }

    if (order.status === 'delivered') {
      return res.status(400).json({ message: 'Delivered orders cannot be cancelled' });
    }

    // Restock products for cancellable orders
    for (const item of order.items) {
      try {
        const product = await Product.findById(item.product);
        if (product) {
          product.stock += item.quantity;
          if (product.stock > 0 && product.status === 'archived') {
            product.status = 'active';
          }
          await product.save();
        }
      } catch (err) {
        console.error('Error restocking product on order cancel:', err);
      }
    }

    order.status = 'cancelled';
    await order.save();

    const io = req.app.get('io');
    if (io) {
      // Notify sellers involved in this order
      const notifiedSellers = new Set();
      for (const item of order.items) {
        const sellerId = item.seller?.toString();
        if (!sellerId || notifiedSellers.has(sellerId)) continue;
        notifiedSellers.add(sellerId);
        try {
          io.to(`user-${sellerId}`).emit('seller-order-cancelled', {
            orderId: order._id.toString(),
            status: 'cancelled'
          });
        } catch (err) {
          console.error('Failed to emit seller order cancellation', err);
        }
      }
      // Notify buyer room
      try {
        io.to(`user-${req.user.id}`).emit('buyer-order-cancelled', {
          orderId: order._id.toString(),
          status: 'cancelled'
        });
      } catch (err) {
        console.error('Failed to emit buyer order cancellation', err);
      }
    }

    res.json({ success: true, order });
  } catch (err) {
    console.error('CANCEL ORDER ERROR:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Seller can cancel orders for their products
exports.cancelOrderBySeller = async (req, res) => {
  try {
    const sellerId = req.user.id;
    const order = await Order.findById(req.params.id).populate('items.product');
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.status === 'cancelled') {
      return res.status(400).json({ message: 'Order already cancelled' });
    }

    if (order.status === 'delivered') {
      return res.status(400).json({ message: 'Delivered orders cannot be cancelled' });
    }

    // Check if this seller has items in this order
    const sellerItems = order.items.filter(item => item.seller.toString() === sellerId);
    if (sellerItems.length === 0) {
      return res.status(403).json({ message: 'You do not have any items in this order' });
    }

    const totalItemsCount = order.items.length;
    const isAllItemsFromThisSeller = sellerItems.length === totalItemsCount;

    // Restock products for this seller's items only
    for (const item of sellerItems) {
      try {
        const product = await Product.findById(item.product);
        if (product && product.seller.toString() === sellerId) {
          product.stock += item.quantity;
          if (product.stock > 0 && product.status === 'archived') {
            product.status = 'active';
          }
          await product.save();
          
          // Emit product update
          try {
            const io = req.app.get('io');
            if (io) {
              const populated = await Product.findById(product._id).populate('seller', 'name email');
              if (populated) {
                io.emit('product-updated', populated);
                io.emit('products-updated');
              }
            }
          } catch (e) {
            // ignore emit errors
          }
        }
      } catch (err) {
        console.error('Error restocking product on seller order cancel:', err);
      }
    }

    // If all items in the order belong to this seller, cancel the entire order
    // Otherwise, just remove this seller's items from the order
    if (isAllItemsFromThisSeller) {
      order.status = 'cancelled';
      await order.save();
    } else {
      // Remove seller's items from the order
      order.items = order.items.filter(item => item.seller.toString() !== sellerId);
      // Recalculate total
      order.total = order.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      await order.save();
    }

    const io = req.app.get('io');
    if (io) {
      // Notify buyer
      try {
        io.to(`user-${order.buyer.toString()}`).emit('buyer-order-cancelled', {
          orderId: order._id.toString(),
          status: isAllItemsFromThisSeller ? 'cancelled' : 'partially-cancelled',
          cancelledItems: sellerItems.map(item => ({
            productId: item.product._id || item.product,
            quantity: item.quantity
          }))
        });
      } catch (err) {
        console.error('Failed to emit buyer order cancellation', err);
      }
      
      // Notify seller
      try {
        io.to(`user-${sellerId}`).emit('seller-order-cancelled', {
          orderId: order._id.toString(),
          status: 'cancelled'
        });
      } catch (err) {
        console.error('Failed to emit seller order cancellation', err);
      }
    }

    res.json({ 
      success: true, 
      order,
      message: isAllItemsFromThisSeller 
        ? 'Order cancelled successfully' 
        : 'Your items have been removed from the order'
    });
  } catch (err) {
    console.error('CANCEL ORDER BY SELLER ERROR:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
