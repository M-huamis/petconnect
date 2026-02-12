export const APPOINTMENT_FILTERS = [
  { key: 'all', label: 'All', match: () => true },
  { key: 'pending', label: 'Pending', match: status => ['pending', 'contacted', 'confirmed'].includes(status?.toLowerCase()) },
  { key: 'completed', label: 'Completed', match: status => status?.toLowerCase() === 'completed' },
  { key: 'cancelled', label: 'Cancelled', match: status => status?.toLowerCase() === 'cancelled' }
];

export const PROGRESS_STAGES = [
  { key: 'pending', label: 'Pending', color: 'bg-yellow-500' },
  { key: 'contacted', label: 'Contacted', color: 'bg-blue-500' },
  { key: 'confirmed', label: 'Confirmed', color: 'bg-indigo-500' },
  { key: 'completed', label: 'Completed', color: 'bg-green-500' }
];

export const STATUS_MESSAGES = {
  pending: 'Appointment request received, waiting for your response...',
  contacted: 'You have contacted the client',
  confirmed: 'Appointment confirmed! Ready for consultation',
  completed: 'Appointment completed successfully!',
  cancelled: 'Appointment has been cancelled'
};

export const STATUS_BADGES = {
  pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  contacted: 'bg-blue-100 text-blue-800 border-blue-200',
  confirmed: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  completed: 'bg-green-100 text-green-800 border-green-200',
  cancelled: 'bg-red-100 text-red-700 border-red-200',
  default: 'bg-gray-100 text-gray-600 border-gray-200'
};


