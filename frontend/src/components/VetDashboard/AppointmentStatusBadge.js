import React from 'react';

const AppointmentStatusBadge = ({ status }) => {
  const normalized = (status || '').toLowerCase();
  const mapping = {
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-green-100 text-green-700',
    completed: 'bg-blue-100 text-blue-700',
    cancelled: 'bg-red-100 text-red-700',
    rejected: 'bg-red-100 text-red-700',
    rescheduled: 'bg-purple-100 text-purple-700',
  };
  const label = normalized ? normalized.charAt(0).toUpperCase() + normalized.slice(1) : 'Pending';
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${mapping[normalized] || mapping.pending}`}>
      {label}
    </span>
  );
};

export default AppointmentStatusBadge;


