import { STATUS_BADGES, PROGRESS_STAGES, STATUS_MESSAGES } from './appointmentConstants';

export const formatDateTime = (date) => {
  if (!date) return 'N/A';
  try {
    return new Date(date).toLocaleString();
  } catch (e) {
    return date;
  }
};

export const formatCurrency = (amount) => {
  if (amount == null) return 'N/A';
  return `Rs ${Number(amount).toFixed(2)}`;
};

export const getStatusBadge = (status, palette = {}) => {
  const normalized = (status || '').toLowerCase();
  return palette[normalized] || STATUS_BADGES[normalized] || STATUS_BADGES.default;
};

export const getProgressStages = (status) => {
  const normalizedStatus = status?.toLowerCase() || 'pending';
  const stages = PROGRESS_STAGES;
  
  let currentStageIndex = 0;
  if (normalizedStatus === 'contacted') currentStageIndex = 1;
  else if (normalizedStatus === 'confirmed') currentStageIndex = 2;
  else if (normalizedStatus === 'completed') currentStageIndex = 3;
  
  return { stages, currentStageIndex, currentStatus: normalizedStatus };
};

export const getStatusMessage = (status) => {
  const normalizedStatus = status?.toLowerCase() || 'pending';
  return STATUS_MESSAGES[normalizedStatus] || 'Status updated';
};
