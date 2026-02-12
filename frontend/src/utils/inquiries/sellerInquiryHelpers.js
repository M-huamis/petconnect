// Helper functions for seller inquiries

export const SELLER_INQUIRY_FILTERS = [
  { key: 'active', label: 'Active', match: status => ['pending', 'contacted'].includes(status) },
  { key: 'completed', label: 'Completed', match: status => status === 'completed' },
  { key: 'cancelled', label: 'Cancelled', match: status => status === 'cancelled' },
  { key: 'all', label: 'All', match: () => true }
];

export const formatCurrency = (value) => {
  if (value === null || value === undefined) return null;
  const amount = Number(value);
  if (Number.isNaN(amount)) return null;
  try {
    return amount.toLocaleString('en-PK', { style: 'currency', currency: 'PKR' });
  } catch (err) {
    return `Rs ${amount.toLocaleString('en-PK')}`;
  }
};

export const calculateInquirySummary = (inquiries) => {
  const summary = {
    active: 0,
    completed: 0,
    cancelled: 0,
    all: inquiries.length
  };

  inquiries.forEach((inquiry) => {
    const status = inquiry.status || 'pending';
    if (status === 'completed') {
      summary.completed += 1;
    } else if (status === 'cancelled') {
      summary.cancelled += 1;
    } else if (status === 'pending' || status === 'contacted') {
      summary.active += 1;
    }
  });

  return summary;
};

export const filterInquiries = (inquiries, activeFilter) => {
  const filter = SELLER_INQUIRY_FILTERS.find(f => f.key === activeFilter) || SELLER_INQUIRY_FILTERS[0];
  const filtered = inquiries.filter(inquiry => filter.match(inquiry.status || 'pending'));
  return filtered.sort((a, b) => {
    const dateA = new Date(a.createdAt || a.updatedAt || 0);
    const dateB = new Date(b.createdAt || b.updatedAt || 0);
    return dateB - dateA;
  });
};

export const getOrderTypeLabel = (orderType) => {
  const labels = {
    pet: 'Pet Purchase',
    product: 'Product Order',
    service: 'Service Booking',
    adoption: 'Adoption Request',
    lost: 'Lost Pet Report',
    found: 'Found Pet Report'
  };
  return labels[orderType] || orderType;
};

export const getOrderTypeIcon = (orderType) => {
  const icons = {
    pet: '🐾',
    product: '📦',
    service: '🛎️',
    adoption: '❤️',
    lost: '🔍',
    found: '🎉'
  };
  return icons[orderType] || '📋';
};

