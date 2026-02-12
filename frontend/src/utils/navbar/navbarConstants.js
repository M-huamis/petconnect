// Helper function to get dashboard path based on role
export const getDashboardPath = (userRole) => {
  if (userRole === 'seller') {
    return '/seller-dashboard';
  } else if (userRole === 'vet') {
    return '/vet-dashboard';
  } else if (userRole === 'buyer') {
    return '/buyer-dashboard';
  } else if (userRole === 'admin') {
    return '/admin-dashboard';
  } else {
    return '/buyer-dashboard'; // Default
  }
};

export const getDashboardLinkInfo = (userRole) => {
  const dashboardPath = getDashboardPath(userRole);
  if (userRole === 'buyer') {
    return {
      label: 'Inquiries',
      path: '/buyer/inquiries'
    };
  } else if (userRole === 'seller') {
    return {
      label: 'Inquiries',
      path: '/seller/inquiries'
    };
  } else if (userRole === 'vet') {
    return {
      label: 'Sales',
      path: dashboardPath
    };
  } else {
    return {
      label: 'Sales',
      path: dashboardPath
    };
  }
};

export const navLinks = [
  { label: 'Pets', to: '/pets' },
  { label: 'Products', to: '/store' },
  { label: 'Services', to: '/services' },
  { label: 'Sales', to: null, isDashboard: true },
];

export const vetNavLinks = [
  { label: 'Dashboard', to: '/vet-dashboard' },
  { label: 'Appointments', to: '/vet/appointments' },
  { label: 'Clients', to: '/vet/clients' },
  { label: 'Pet Health', to: '/vet/pet-health' },
];

export const adminNavLinks = [
  { label: 'Queries', to: '/admin/queries' },
  { label: 'Vets', to: '/admin/vets' },
  { label: 'Sellers', to: '/admin/sellers' },
  { label: 'Buyers', to: '/admin/buyers' },
];

