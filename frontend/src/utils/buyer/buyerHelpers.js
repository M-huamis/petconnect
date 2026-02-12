// Helper functions for buyer dashboard

export const normalizeAmount = (value) => {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : 0;
  }
  if (typeof value === 'string') {
    const cleaned = value.replace(/[^0-9.-]/g, '');
    const num = Number(cleaned);
    return Number.isFinite(num) ? num : 0;
  }
  return 0;
};

export const normalizeQuantity = (value) => {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value > 0 ? value : 1;
  }
  if (value === null || value === undefined) return 1;
  const cleaned = String(value).replace(/[^0-9.-]/g, '');
  const num = Number(cleaned);
  return Number.isFinite(num) && num > 0 ? num : 1;
};

export const formatCurrency = (value) => {
  const amount = normalizeAmount(value);
  try {
    if (amount % 1 === 0) {
      return `Rs ${Math.round(amount).toLocaleString('en-PK')}`;
    }
    return `Rs ${amount.toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  } catch (err) {
    const rounded = Math.round(amount);
    if (rounded % 1 === 0) {
      return `Rs ${rounded.toLocaleString('en-PK')}`;
    }
    return `Rs ${amount.toLocaleString('en-PK')}`;
  }
};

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
  return months;
};

export const calculateMonthlySpending = (orders, inquiries, appointments, last6Months) => {
  const sums = Object.fromEntries(last6Months.map(m => [m.key, 0]));
  
  for (const o of orders) {
    const dateStr = o.createdAt || o.orderDate;
    if (!dateStr) continue;
    
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) continue;
    
    const year = d.getFullYear();
    const month = d.getMonth();
    const key = `${year}-${month}`;
    
    if (key in sums) {
      const orderTotal = normalizeAmount(o.total);
      sums[key] += orderTotal;
    }
  }
  
  const completedInquiries = inquiries.filter(i => {
    const status = i.status?.toLowerCase();
    return status === 'completed';
  });
  
  for (const inquiry of completedInquiries) {
    const dateStr = inquiry.updatedAt || inquiry.createdAt;
    if (!dateStr) continue;
    
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) continue;
    
    const year = d.getFullYear();
    const month = d.getMonth();
    const key = `${year}-${month}`;
    
    if (key in sums) {
      const price = normalizeAmount(inquiry.pet?.price ?? inquiry.price ?? 0);
      const quantity = inquiry.orderType === 'product' ? normalizeQuantity(inquiry.quantity || 1) : 1;
      sums[key] += price * quantity;
    }
  }
  
  for (const apt of appointments) {
    const dateStr = apt.date || apt.createdAt;
    if (!dateStr) continue;
    
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) continue;
    
    const year = d.getFullYear();
    const month = d.getMonth();
    const key = `${year}-${month}`;
    
    if (key in sums && apt.status !== 'cancelled') {
      const fee = normalizeAmount(apt.fee || 0);
      sums[key] += fee;
    }
  }
  
  return last6Months.map(m => ({ label: m.label, value: Math.round(sums[m.key]) }));
};

export const calculateMonthlyOrders = (orders, inquiries, appointments, last6Months) => {
  const counts = Object.fromEntries(last6Months.map(m => [m.key, 0]));
  
  for (const o of orders) {
    const dateStr = o.createdAt || o.orderDate;
    if (!dateStr) continue;
    
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) continue;
    
    const year = d.getFullYear();
    const month = d.getMonth();
    const key = `${year}-${month}`;
    
    if (key in counts) {
      counts[key] += 1;
    }
  }
  
  const completedInquiries = inquiries.filter(i => {
    const status = i.status?.toLowerCase();
    return status === 'completed';
  });
  
  for (const inquiry of completedInquiries) {
    const dateStr = inquiry.updatedAt || inquiry.createdAt;
    if (!dateStr) continue;
    
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) continue;
    
    const year = d.getFullYear();
    const month = d.getMonth();
    const key = `${year}-${month}`;
    
    if (key in counts) {
      counts[key] += 1;
    }
  }
  
  for (const apt of appointments) {
    const dateStr = apt.date || apt.createdAt;
    if (!dateStr) continue;
    
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) continue;
    
    const year = d.getFullYear();
    const month = d.getMonth();
    const key = `${year}-${month}`;
    
    if (key in counts && apt.status !== 'cancelled') {
      counts[key] += 1;
    }
  }
  
  return last6Months.map(m => ({ label: m.label, value: counts[m.key] }));
};

export const calculateCurrentMonthData = (orders, inquiries, appointments) => {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const currentKey = `${currentYear}-${currentMonth}`;
  const currentMonthName = now.toLocaleString('default', { month: 'short' });
  
  let spending = 0;
  let ordersCount = 0;
  
  for (const o of orders) {
    const dateStr = o.createdAt || o.orderDate;
    if (!dateStr) continue;
    
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) continue;
    
    const year = d.getFullYear();
    const month = d.getMonth();
    const key = `${year}-${month}`;
    
    if (key === currentKey) {
      const orderTotal = normalizeAmount(o.total);
      spending += orderTotal;
      ordersCount += 1;
    }
  }
  
  const completedInquiries = inquiries.filter(i => {
    const status = i.status?.toLowerCase();
    return status === 'completed';
  });
  
  for (const inquiry of completedInquiries) {
    const dateStr = inquiry.updatedAt || inquiry.createdAt;
    if (!dateStr) continue;
    
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) continue;
    
    const year = d.getFullYear();
    const month = d.getMonth();
    const key = `${year}-${month}`;
    
    if (key === currentKey) {
      const price = normalizeAmount(inquiry.pet?.price ?? inquiry.price ?? 0);
      const quantity = inquiry.orderType === 'product' ? normalizeQuantity(inquiry.quantity || 1) : 1;
      spending += price * quantity;
      ordersCount += 1;
    }
  }
  
  for (const apt of appointments) {
    const dateStr = apt.date || apt.createdAt;
    if (!dateStr) continue;
    
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) continue;
    
    const year = d.getFullYear();
    const month = d.getMonth();
    const key = `${year}-${month}`;
    
    if (key === currentKey && apt.status !== 'cancelled') {
      const fee = normalizeAmount(apt.fee || 0);
      spending += fee;
      ordersCount += 1;
    }
  }
  
  return {
    spending: Math.round(spending),
    ordersCount: ordersCount,
    monthName: currentMonthName
  };
};

export const calculateTotals = (orders, inquiries, appointments) => {
  const totalSpent = orders.reduce((sum, o) => sum + normalizeAmount(o.total), 0);
  
  const completedInquiries = inquiries.filter(i => {
    const status = i.status?.toLowerCase();
    return status === 'completed';
  });
  
  const inquirySpending = completedInquiries.reduce((sum, inq) => {
    const price = normalizeAmount(inq.pet?.price ?? inq.price ?? 0);
    const quantity = inq.orderType === 'product' ? normalizeQuantity(inq.quantity || 1) : 1;
    return sum + (price * quantity);
  }, 0);
  
  const appointmentSpending = appointments
    .filter(apt => apt.status !== 'cancelled')
    .reduce((sum, apt) => sum + normalizeAmount(apt.fee || 0), 0);
  
  const totalSpending = Math.round(totalSpent + inquirySpending + appointmentSpending);
  
  const totalOrders = orders.length + completedInquiries.length;
  
  const upcomingAppointments = appointments.filter(apt => {
    if (!apt.date) return false;
    const aptDate = new Date(apt.date);
    const now = new Date();
    // Check if date is valid
    if (isNaN(aptDate.getTime())) return false;
    // Exclude cancelled and completed appointments
    const status = apt.status?.toLowerCase();
    if (status === 'cancelled' || status === 'completed') return false;
    // Only include future appointments (date is after now)
    return aptDate > now;
  }).length;
  
  const totalAppointments = appointments.filter(apt => apt.status !== 'cancelled').length;
  
  return {
    totalSpending,
    totalOrders,
    upcomingAppointments,
    totalAppointments
  };
};

export const calculatePurchaseByType = (orders, inquiries, bookings) => {
  const breakdown = {
    product: 0,
    pet: 0,
    service: 0,
    appointment: 0
  };
  
  for (const o of orders) {
    breakdown.product += (o.items || []).length;
  }
  
  const completedInquiries = inquiries.filter(i => {
    const status = i.status?.toLowerCase();
    return status === 'completed';
  });
  
  for (const inquiry of completedInquiries) {
    const orderType = inquiry.orderType || 'pet';
    if (orderType === 'product') {
      breakdown.product += normalizeQuantity(inquiry.quantity || 1);
    } else if (orderType === 'pet' || orderType === 'adoption') {
      breakdown.pet += 1;
    } else if (orderType === 'service') {
      breakdown.service += 1;
    }
  }
  
  // Include completed bookings in service purchases
  const completedBookings = (bookings || []).filter(b => {
    const status = b.status?.toLowerCase();
    return status === 'completed' || status === 'confirmed';
  });
  
  breakdown.service += completedBookings.length;
  
  return [
    { type: 'product', label: 'Products', value: breakdown.product },
    { type: 'pet', label: 'Pets', value: breakdown.pet },
    { type: 'service', label: 'Services', value: breakdown.service },
    { type: 'appointment', label: 'Appointments', value: breakdown.appointment }
  ].filter(item => item.value > 0);
};

