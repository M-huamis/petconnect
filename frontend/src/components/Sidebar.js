import React, { useState, useEffect, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaPaw } from 'react-icons/fa';
import { MdPets, MdStore, MdMiscellaneousServices, MdOutlineMedicalServices, MdChat, MdDashboard, MdPerson, MdStoreMallDirectory, MdAssignment, MdPeople, MdHealthAndSafety, MdSettings, MdFavorite, MdSearch } from 'react-icons/md';
import '../fonts.css';


// Buyer-specific links - ordered as: Pets → Store → Services → Vets → Adoption → Chatbot → Lost & Found
const buyerSpecificLinks = [
  { name: 'Pets', path: '/pets', icon: <MdPets /> },
  { name: 'Store', path: '/store', icon: <MdStore /> },
  { name: 'Services', path: '/services', icon: <MdMiscellaneousServices /> },
  { name: 'Vets', path: '/vets', icon: <MdOutlineMedicalServices /> },
  { name: 'Adoption', path: '/adoption', icon: <MdFavorite /> },
  { name: 'Chatbot', path: '/chatbot', icon: <MdChat /> },
  { name: 'Lost & Found', path: '/lostfound', icon: <MdSearch /> },
];

// Seller-specific links - ordered as: Sell Pet → Sell Product → Sell Services → Adoption → Lost & Found → Chatbot
const sellerSpecificLinks = [
  { name: 'Sell Pet', path: '/pets', icon: <MdPets /> },
  { name: 'Sell Product', path: '/store', icon: <MdStore /> },
  { name: 'Sell Services', path: '/services', icon: <MdMiscellaneousServices /> },
  { name: 'Adoption', path: '/adoption', icon: <MdFavorite /> },
  { name: 'Lost & Found', path: '/lostfound', icon: <MdSearch /> },
  { name: 'Chatbot', path: '/chatbot', icon: <MdChat /> },
];

// Vet-specific links
const vetSpecificLinks = [
  { name: 'Chatbot', path: '/chatbot', icon: <MdChat /> },
];

const vetLinks = [
  { name: 'Vet Dashboard', path: '/vet-dashboard', icon: <MdDashboard /> },
  { name: 'Appointments', path: '/vet/appointments', icon: <MdAssignment /> },
  { name: 'Clients', path: '/vet/clients', icon: <MdPeople /> },
  { name: 'Pet Health Monitor', path: '/vet/pet-health', icon: <MdHealthAndSafety /> },
  { name: 'Profile Settings', path: '/vet/profile-settings', icon: <MdSettings /> },
];
const buyerLinks = [
  { name: 'Dashboard', path: '/buyer-dashboard', icon: <MdPerson /> },
  { name: 'Inquiries', path: '/buyer/inquiries', icon: <MdAssignment /> },
];
const sellerLinks = [
  { name: 'Dashboard', path: '/seller-dashboard', icon: <MdStoreMallDirectory /> },
  { name: 'Inquiries', path: '/seller/inquiries', icon: <MdAssignment /> },
];
const adminLinks = [
  { name: 'Admin Dashboard', path: '/admin-dashboard', icon: <MdDashboard /> },
  { name: 'Queries', path: '/admin/queries', icon: <MdAssignment /> },
];
const adminSpecificLinks = [
  { name: 'Vets', path: '/admin/vets', icon: <MdOutlineMedicalServices /> },
  { name: 'Sellers', path: '/admin/sellers', icon: <MdStore /> },
  { name: 'Buyers', path: '/admin/buyers', icon: <MdPeople /> },
];

const Sidebar = () => {
  const [open, setOpen] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const location = useLocation();
  
  // Get user role from localStorage and update on changes
  useEffect(() => {
    const getUserRole = () => {
      try {
        const userStr = localStorage.getItem('user');
        if (userStr) {
          const user = JSON.parse(userStr);
          const role = user?.role ? user.role.toLowerCase().trim() : null;
          setUserRole(role);
          // Debug in development
          if (process.env.NODE_ENV === 'development') {
            console.log('Sidebar - User Role Updated:', role);
      }
        } else {
          setUserRole(null);
        }
      } catch (error) {
        console.error('Error parsing user from localStorage:', error);
        setUserRole(null);
      }
    };
    
    // Get initial role
    getUserRole();
    
    // Listen for storage changes (when user logs in/out in another tab)
    const handleStorageChange = (e) => {
      if (e.key === 'user' || e.key === null) {
        getUserRole();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    // Also listen for custom events (when user logs in/out in same tab)
    const handleUserChange = () => {
      getUserRole();
    };
    
    window.addEventListener('userChanged', handleUserChange);
    
    // Check role periodically (fallback) - check every 60 seconds (reduced from 5s for better performance)
    const interval = setInterval(getUserRole, 60000);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('userChanged', handleUserChange);
      clearInterval(interval);
    };
  }, []);
  
  // Build role-specific navigation links - STRICT role separation
  const links = useMemo(() => {
    let roleLinks = [];
    
      if (userRole === 'buyer') {
      // Buyer ONLY: Dashboard, Inquiries, Buy Pets, Store, Services, Vets, Chatbot
      roleLinks = [
        ...buyerLinks, // Buyer Dashboard, Inquiries
        ...buyerSpecificLinks, // Buy Pets, Store, Services, Vets, Chatbot
      ];
    } else if (userRole === 'seller') {
      // Seller ONLY: Dashboard, Order Inquiries, Sell Pet, Sell Product, Sell Services, Chatbot
      roleLinks = [
        ...sellerLinks, // Seller Dashboard, Order Inquiries
        ...sellerSpecificLinks, // Sell Pet, Sell Product, Sell Services, Chatbot
        ];
      } else if (userRole === 'vet') {
      // Vet ONLY: Dashboard, Appointments, Clients, Pet Health Monitor, Chatbot, Profile Settings
      const vetLinksWithoutSettings = vetLinks.filter(link => link.name !== 'Profile Settings');
      const settingsLink = vetLinks.find(link => link.name === 'Profile Settings');
      roleLinks = [
        ...vetLinksWithoutSettings, // Vet Dashboard, Appointments, Clients, Pet Health Monitor
        ...vetSpecificLinks, // Chatbot
      ];
      if (settingsLink) {
        roleLinks.push(settingsLink); // Profile Settings at the end
      }
    } else if (userRole === 'admin') {
      // Admin ONLY: Admin Dashboard, Vets, Sellers, Buyers
      roleLinks = [
        ...adminLinks, // Admin Dashboard
        ...adminSpecificLinks, // Vets, Sellers, Buyers
      ];
    } else {
      // Guest/Unauthenticated: Show buyer-related links only (no dashboard)
      roleLinks = [
        ...buyerSpecificLinks.filter(link => link.name !== 'Vets'), // Buy Pets, Adoption, Lost & Found, Store, Services, Chatbot (hide Vets for guests)
      ];
    }
    
    // Debug in development
    if (process.env.NODE_ENV === 'development') {
      console.log('Sidebar - Current Role:', userRole);
      console.log('Sidebar - Showing Links:', roleLinks.map(l => l.name));
    }
    
    return roleLinks;
  }, [userRole]);

  const NavLink = ({ link }) => {
    const active = location.pathname === link.path || location.pathname.startsWith(link.path + '/');
    return (
      <Link
        to={link.path}
        className={`group flex items-center gap-2 px-2 py-2 rounded text-sm font-semibold hover:bg-yellow-50 relative transition duration-200 ease-in-out hover:scale-[1.03] active:scale-95 ${
          active
            ? 'bg-white text-yellow-900 shadow-md'
            : 'text-yellow-900 hover:text-yellow-950'
        }`}
        onClick={() => setOpen(false)}
        style={{ fontFamily: "'Baloo 2', cursive", fontWeight: 700 }}
      >
        <span className={`absolute left-0 h-5 w-1 rounded bg-yellow-500 transition-opacity ${active ? 'opacity-100' : 'opacity-0 group-hover:opacity-50'}`} />
        <span className={`text-lg ${active ? 'text-yellow-700' : 'text-yellow-700'}`}>{link.icon}</span>
        <span className="truncate">{link.name}</span>
      </Link>
    );
  };

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="md:hidden fixed top-4 left-4 z-50 border border-transparent rounded p-2"
        style={{ background: '#fef9c3' }}
        onClick={() => setOpen(!open)}
        aria-label="Toggle navigation"
      >
        <span className="text-xl text-yellow-700">☰</span>
      </button>

      {/* Sidebar with Framer Motion animation */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed inset-0 z-50 bg-black/40 md:hidden"
            onClick={() => setOpen(false)}
          >
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="absolute top-0 left-0 h-full w-56 border-r border-transparent flex flex-col"
              style={{ background: '#FDE68A' }}
              onClick={e => e.stopPropagation()}
            >
              <div className="px-4 py-4 border-b border-transparent">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 font-extrabold text-yellow-900 tracking-tight text-lg group select-none bg-white border border-yellow-200 rounded-full px-3 py-2 shadow-sm">
                    <FaPaw className="text-4xl text-yellow-700" style={{ transform: 'rotate(-15deg)' }} />
                    <span className="text-xl font-black tracking-widest ml-1 sidebar-logo-font" style={{fontFamily: 'Luckiest Guy, cursive'}}>PET CONNECT</span>
                  </div>
                  <button className="text-yellow-900 ml-auto" onClick={() => setOpen(false)} aria-label="Close navigation">✕</button>
                </div>
              </div>
              <div className="px-2 py-4 space-y-2 flex-1 overflow-y-auto">
                <div className="px-2 text-xs uppercase tracking-wide text-yellow-800 font-bold" style={{ fontFamily: "'Baloo 2', cursive" }}>Main</div>
                {links.map((link, index) => (
                  <NavLink key={`${link.path}-${link.name}-${index}`} link={link} />
                ))}
              </div>
              {/* Bottom Image */}
              <div className="px-4 pt-4 pb-0 border-t border-transparent flex justify-center items-center">
                <img 
                  src="/Sidebarcat.png" 
                  alt="Pet Connect" 
                  className="w-full max-w-[180px] max-h-[150px] h-auto object-contain rounded-lg"
                />
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop sidebar */}
      <aside
        className="hidden md:flex flex-col fixed top-0 left-0 h-full w-56 border-r border-transparent z-40"
        style={{ background: '#FDE68A' }}
      >
        <div className="px-4 py-4 border-b border-transparent">
          <div className="flex items-center gap-3 font-extrabold text-yellow-900 tracking-tight text-lg group select-none bg-white border border-yellow-200 rounded-full px-3 py-2 shadow-sm">
            <FaPaw className="text-4xl text-yellow-700" style={{ transform: 'rotate(-15deg)' }} />
            <span className="text-xl font-black tracking-widest ml-1 sidebar-logo-font" style={{fontFamily: 'Luckiest Guy, cursive'}}>PET CONNECT</span>
          </div>
        </div>
        <div className="px-2 py-4 space-y-2 flex-1 overflow-y-auto">
          <div className="px-2 text-xs uppercase tracking-wide text-yellow-700 font-bold">Main</div>
          {links.map((link, index) => (
            <NavLink key={`${link.path}-${link.name}-${index}`} link={link} />
          ))}
        </div>
        {/* Bottom Image */}
        <div className="px-4 pt-4 pb-0 border-t border-transparent flex justify-center items-center mt-auto">
          <img 
            src="/Sidebarcat.png" 
            alt="Pet Connect" 
            className="w-full max-w-[180px] max-h-[150px] h-auto object-contain rounded-lg"
          />
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
