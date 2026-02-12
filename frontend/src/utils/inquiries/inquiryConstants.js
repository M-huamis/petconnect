import {
  MdPets,
  MdShoppingCart,
  MdBuild,
  MdFavorite,
  MdSearch,
  MdOutlineMedicalServices
} from 'react-icons/md';

export const statusConfig = {
  pending: { label: 'Pending', badge: 'bg-yellow-100 text-yellow-800', dot: 'bg-yellow-500' },
  contacted: { label: 'Contacted', badge: 'bg-blue-100 text-blue-800', dot: 'bg-blue-500' },
  completed: { label: 'Completed', badge: 'bg-green-100 text-green-800', dot: 'bg-green-500' },
  cancelled: { label: 'Cancelled', badge: 'bg-red-100 text-red-700', dot: 'bg-red-500' }
};

export const orderTypeConfig = {
  pet: { label: 'Pet Purchase', badge: 'bg-green-100 text-green-800', icon: MdPets },
  adoption: { label: 'Adoption', badge: 'bg-blue-100 text-blue-800', icon: MdFavorite },
  product: { label: 'Product', badge: 'bg-purple-100 text-purple-800', icon: MdShoppingCart },
  service: { label: 'Service', badge: 'bg-indigo-100 text-indigo-800', icon: MdBuild },
  lostfound: { label: 'Lost & Found', badge: 'bg-pink-100 text-pink-800', icon: MdSearch },
  appointment: { label: 'Vet Appointment', badge: 'bg-teal-100 text-teal-800', icon: MdOutlineMedicalServices }
};

export const orderTypeLabelMap = {
  pet: 'Pet Purchase',
  adoption: 'Pet Adoption',
  product: 'Product Order',
  service: 'Service Booking',
  lostfound: 'Lost & Found Request',
  appointment: 'Vet Appointment'
};

export const inquiryPalette = {
  pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  active: 'bg-blue-100 text-blue-800 border-blue-200',
  completed: 'bg-green-100 text-green-800 border-green-200',
  cancelled: 'bg-red-100 text-red-700 border-red-200',
  default: 'bg-gray-100 text-gray-600 border-gray-200'
};

export const filters = [
  { key: 'all', label: 'All', match: () => true },
  { key: 'completed', label: 'Completed', match: status => status?.toLowerCase() === 'completed' },
  { key: 'cancelled', label: 'Cancelled', match: status => status?.toLowerCase() === 'cancelled' }
];

export const upcomingFilters = [
  { key: 'all', label: 'All' },
  { key: 'appointments', label: 'Appointments' },
  { key: 'services', label: 'Services' },
  { key: 'orders', label: 'Orders' },
  { key: 'product', label: 'Products' },
  { key: 'pet', label: 'Pets & Adoption' },
  { key: 'other', label: 'Other' }
];

