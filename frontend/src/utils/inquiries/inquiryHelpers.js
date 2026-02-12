export const statusBadge = (status, palette) => {
  const normalized = status?.toLowerCase() || 'pending';
  const styles = {
    pending: palette.pending,
    contacted: palette.active,
    confirmed: palette.active,
    paid: palette.active,
    shipped: palette.active,
    completed: palette.completed,
    delivered: palette.completed,
    cancelled: palette.cancelled,
    default: palette.default
  };
  return styles[normalized] || styles.default;
};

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

export const formatDateTime = (date) => {
  if (!date) return 'N/A';
  try {
    return new Date(date).toLocaleString();
  } catch (e) {
    return date;
  }
};

export const getProgressStages = (status) => {
  const normalizedStatus = status?.toLowerCase() || 'pending';
  const stages = [
    { key: 'pending', label: 'Pending', color: 'bg-yellow-500' },
    { key: 'contacted', label: 'Contacted', color: 'bg-blue-500' },
    { key: 'confirmed', label: 'Confirmed', color: 'bg-indigo-500' },
    { key: 'completed', label: 'Completed', color: 'bg-green-500' }
  ];
  
  let currentStageIndex = 0;
  if (normalizedStatus === 'contacted') currentStageIndex = 1;
  else if (normalizedStatus === 'confirmed') currentStageIndex = 2;
  else if (normalizedStatus === 'completed') currentStageIndex = 3;
  
  return { stages, currentStageIndex, currentStatus: normalizedStatus };
};

export const getStatusMessage = (status) => {
  const normalizedStatus = status?.toLowerCase() || 'pending';
  const messages = {
    pending: 'Request submitted, waiting for response...',
    contacted: 'Seller/Vet has contacted you',
    confirmed: 'Request confirmed! Next phase in progress',
    completed: 'Request completed successfully!',
    cancelled: 'Request has been cancelled'
  };
  return messages[normalizedStatus] || 'Status updated';
};

