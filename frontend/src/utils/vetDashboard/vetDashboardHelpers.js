export const formatCurrency = (value) => {
  const amount = Number.isFinite(Number(value)) ? Number(value) : 0;
  try {
    return amount.toLocaleString('en-PK', { style: 'currency', currency: 'PKR' });
  } catch (err) {
    return `Rs ${amount.toLocaleString('en-PK')}`;
  }
};

export const formatDateTime = (value, options = {}) => {
  if (!value) return 'N/A';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleString('en-PK', {
    dateStyle: options.dateStyle || 'medium',
    timeStyle: options.timeStyle || 'short',
  });
};


