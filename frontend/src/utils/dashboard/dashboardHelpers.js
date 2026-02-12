// Helper functions for dashboard calculations

export const getLast6Months = () => {
  const now = new Date();
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const year = d.getFullYear();
    const month = d.getMonth();
    months.push({ 
      key: `${year}-${month}`, 
      label: d.toLocaleString('default', { month: 'short' })
    });
  }
  if (process.env.NODE_ENV === 'development') {
    console.log('Last 6 months keys:', months.map(m => `${m.label} (${m.key})`));
  }
  return months;
};

export const calculateMonthlySales = (orders, inquiries, last6Months, userId) => {
  const counts = Object.fromEntries(last6Months.map(m => [m.key, 0]));
  
  const completedOrders = orders.filter(o => o.status === 'completed' || o.status === 'delivered');
  for (const o of completedOrders) {
    const dateStr = o.orderDate || o.createdAt;
    if (!dateStr) continue;
    
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) continue;
    
    const year = d.getFullYear();
    const month = d.getMonth();
    const key = `${year}-${month}`;
    
    if (key in counts) {
      const items = (o.items || []).filter(i => {
        const sellerId = i.seller?._id?.toString() || i.seller?.toString() || i.seller;
        return String(sellerId) === String(userId);
      });
      counts[key] += items.reduce((sum, i) => sum + (i.quantity || 0), 0);
    }
  }
  
  const completedInquiries = inquiries.filter(i => {
    const status = i.status?.toLowerCase();
    return status === 'completed';
  });
  
  for (const inquiry of completedInquiries) {
    const inquirySellerId = inquiry.seller?._id?.toString() || inquiry.seller?.toString() || inquiry.seller;
    if (!inquirySellerId || String(inquirySellerId) !== String(userId)) continue;
    
    const dateStr = inquiry.updatedAt || inquiry.createdAt;
    if (!dateStr) continue;
    
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) continue;
    
    const year = d.getFullYear();
    const month = d.getMonth();
    const key = `${year}-${month}`;
    
    if (key in counts) {
      if (inquiry.orderType === 'product') {
        const quantity = inquiry.quantity || 1;
        counts[key] += quantity;
      } else {
        counts[key] += 1;
      }
    }
  }
  
  return last6Months.map(m => ({ label: m.label, value: counts[m.key] }));
};

export const calculateMonthlyRevenue = (orders, inquiries, last6Months, userId) => {
  const sums = Object.fromEntries(last6Months.map(m => [m.key, 0]));
  
  const completedOrders = orders.filter(o => o.status === 'completed' || o.status === 'delivered');
  for (const o of completedOrders) {
    const dateStr = o.orderDate || o.createdAt;
    if (!dateStr) continue;
    
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) continue;
    
    const year = d.getFullYear();
    const month = d.getMonth();
    const key = `${year}-${month}`;
    
    if (key in sums) {
      const items = (o.items || []).filter(i => {
        const sellerId = i.seller?._id?.toString() || i.seller?.toString() || i.seller;
        return String(sellerId) === String(userId);
      });
      sums[key] += items.reduce((sum, i) => sum + ((i.price || 0) * (i.quantity || 0)), 0);
    }
  }
  
  const completedInquiries = inquiries.filter(i => {
    const status = i.status?.toLowerCase();
    return status === 'completed';
  });
  
  for (const inquiry of completedInquiries) {
    const inquirySellerId = inquiry.seller?._id?.toString() || inquiry.seller?.toString() || inquiry.seller;
    if (!inquirySellerId || String(inquirySellerId) !== String(userId)) continue;
    
    const dateStr = inquiry.updatedAt || inquiry.createdAt;
    if (!dateStr) continue;
    
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) continue;
    
    const year = d.getFullYear();
    const month = d.getMonth();
    const key = `${year}-${month}`;
    
    if (key in sums) {
      const price = inquiry.pet?.price || inquiry.price || 0;
      const quantity = (inquiry.orderType === 'product' ? (inquiry.quantity || 1) : 1);
      const revenue = price * quantity;
      sums[key] += revenue;
    }
  }
  
  return last6Months.map(m => ({ label: m.label, value: Math.round(sums[m.key]) }));
};

export const calculateCurrentMonthData = (orders, inquiries, userId) => {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const currentKey = `${currentYear}-${currentMonth}`;
  const currentMonthName = now.toLocaleString('default', { month: 'short' });
  
  let sales = 0;
  let revenue = 0;
  
  const completedOrders = orders.filter(o => o.status === 'completed' || o.status === 'delivered');
  for (const o of completedOrders) {
    const dateStr = o.orderDate || o.createdAt;
    if (!dateStr) continue;
    
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) continue;
    
    const year = d.getFullYear();
    const month = d.getMonth();
    const key = `${year}-${month}`;
    
    if (key === currentKey) {
      const items = (o.items || []).filter(i => {
        const sellerId = i.seller?._id?.toString() || i.seller?.toString() || i.seller;
        return String(sellerId) === String(userId);
      });
      sales += items.reduce((sum, i) => sum + (i.quantity || 0), 0);
      revenue += items.reduce((sum, i) => sum + ((i.price || 0) * (i.quantity || 0)), 0);
    }
  }
  
  const completedInquiries = inquiries.filter(i => {
    const status = i.status?.toLowerCase();
    return status === 'completed';
  });
  
  for (const inquiry of completedInquiries) {
    const inquirySellerId = inquiry.seller?._id?.toString() || inquiry.seller?.toString() || inquiry.seller;
    if (!inquirySellerId || String(inquirySellerId) !== String(userId)) continue;
    
    const dateStr = inquiry.updatedAt || inquiry.createdAt;
    if (!dateStr) continue;
    
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) continue;
    
    const year = d.getFullYear();
    const month = d.getMonth();
    const key = `${year}-${month}`;
    
    if (key === currentKey) {
      if (inquiry.orderType === 'product') {
        sales += (inquiry.quantity || 1);
      } else {
        sales += 1;
      }
      
      const price = inquiry.pet?.price || inquiry.price || 0;
      const quantity = (inquiry.orderType === 'product' ? (inquiry.quantity || 1) : 1);
      revenue += price * quantity;
    }
  }
  
  return {
    sales: sales,
    revenue: Math.round(revenue),
    monthName: currentMonthName
  };
};

export const calculateTotals = (orders, products, pets, services, inquiries, userId) => {
  const completedOrders = orders.filter(o => o.status === 'completed' || o.status === 'delivered');
  const myItems = completedOrders.flatMap(o => {
    const items = (o.items || []).filter(i => {
      const sellerId = i.seller?._id?.toString() || i.seller?.toString() || i.seller;
      return String(sellerId) === String(userId);
    });
    return items;
  });
  
  const completedInquiries = inquiries.filter(i => {
    const status = i.status?.toLowerCase();
    return status === 'completed';
  });
  
  let inquirySales = 0;
  for (const inquiry of completedInquiries) {
    const inquirySellerId = inquiry.seller?._id?.toString() || inquiry.seller?.toString() || inquiry.seller;
    if (!inquirySellerId || String(inquirySellerId) !== String(userId)) continue;
    
    if (inquiry.orderType === 'product') {
      inquirySales += (inquiry.quantity || 1);
    } else {
      inquirySales += 1;
    }
  }
  
  const pendingProductOrders = orders.filter(o => {
    const status = o.status?.toLowerCase();
    return (status === 'pending' || status === 'paid') && status !== 'completed' && status !== 'delivered';
  });
  
  const pendingInquiries = inquiries.filter(i => {
    const status = i.status?.toLowerCase();
    return (status === 'pending' || status === 'contacted') && status !== 'completed' && status !== 'cancelled';
  });
  
  const totalPending = pendingProductOrders.length + pendingInquiries.length;
  
  return {
    sales: myItems.reduce((sum, i) => sum + (i.quantity || 0), 0) + inquirySales,
    servicesCount: services.length,
    productsCount: products.length,
    petsCount: pets.length,
    pendingOrders: totalPending,
  };
};

export const calculateSalesByType = (orders, inquiries, bookings, userId) => {
  const breakdown = {
    product: 0,
    pet: 0,
    service: 0
  };
  
  const completedOrders = orders.filter(o => o.status === 'completed' || o.status === 'delivered');
  for (const o of completedOrders) {
    const items = (o.items || []).filter(i => {
      const sellerId = i.seller?._id?.toString() || i.seller?.toString() || i.seller;
      return String(sellerId) === String(userId);
    });
    breakdown.product += items.reduce((sum, i) => sum + (i.quantity || 0), 0);
  }
  
  const completedInquiries = inquiries.filter(i => {
    const status = i.status?.toLowerCase();
    return status === 'completed';
  });
  
  for (const inquiry of completedInquiries) {
    const inquirySellerId = inquiry.seller?._id?.toString() || inquiry.seller?.toString() || inquiry.seller;
    if (!inquirySellerId || String(inquirySellerId) !== String(userId)) continue;
    
    const orderType = inquiry.orderType || 'pet';
    if (orderType === 'product') {
      breakdown.product += (inquiry.quantity || 1);
    } else if (orderType === 'pet' || orderType === 'adoption') {
      breakdown.pet += 1;
    } else if (orderType === 'service') {
      breakdown.service += 1;
    }
  }
  
  // Include completed bookings in service sales
  const completedBookings = (bookings || []).filter(b => {
    const status = b.status?.toLowerCase();
    return status === 'completed' || status === 'confirmed';
  });
  
  breakdown.service += completedBookings.length;
  
  return [
    { type: 'product', label: 'Products', value: breakdown.product },
    { type: 'pet', label: 'Pets', value: breakdown.pet },
    { type: 'service', label: 'Services', value: breakdown.service }
  ].filter(item => item.value > 0);
};

export const calculateProfitByType = (orders, inquiries, bookings, userId) => {
  const breakdown = {
    product: 0,
    pet: 0,
    service: 0
  };
  
  const completedOrders = orders.filter(o => o.status === 'completed' || o.status === 'delivered');
  for (const o of completedOrders) {
    const items = (o.items || []).filter(i => {
      const sellerId = i.seller?._id?.toString() || i.seller?.toString() || i.seller;
      return String(sellerId) === String(userId);
    });
    breakdown.product += items.reduce((sum, i) => sum + ((i.price || 0) * (i.quantity || 0)), 0);
  }
  
  const completedInquiries = inquiries.filter(i => {
    const status = i.status?.toLowerCase();
    return status === 'completed';
  });
  
  for (const inquiry of completedInquiries) {
    const inquirySellerId = inquiry.seller?._id?.toString() || inquiry.seller?.toString() || inquiry.seller;
    if (!inquirySellerId || String(inquirySellerId) !== String(userId)) continue;
    
    const orderType = inquiry.orderType || 'pet';
    const price = inquiry.pet?.price || inquiry.price || 0;
    const quantity = (orderType === 'product' ? (inquiry.quantity || 1) : 1);
    const revenue = price * quantity;
    
    if (orderType === 'product') {
      breakdown.product += revenue;
    } else if (orderType === 'pet' || orderType === 'adoption') {
      breakdown.pet += revenue;
    } else if (orderType === 'service') {
      breakdown.service += revenue;
    }
  }
  
  // Include completed bookings in service revenue
  const completedBookings = (bookings || []).filter(b => {
    const status = b.status?.toLowerCase();
    return status === 'completed' || status === 'confirmed';
  });
  
  for (const booking of completedBookings) {
    const price = booking.service?.price ?? 0;
    breakdown.service += price;
  }
  
  return [
    { type: 'product', label: 'Products', value: breakdown.product },
    { type: 'pet', label: 'Pets', value: breakdown.pet },
    { type: 'service', label: 'Services', value: breakdown.service }
  ]
    .filter(item => item.value > 0)
    .sort((a, b) => b.value - a.value);
};

