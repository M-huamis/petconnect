import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { MdSmartToy } from 'react-icons/md';

const FloatingChatbotButton = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('user')) || null;
  const userRole = user?.role?.toLowerCase() || 'guest';

  // Hide button on chatbot page
  if (location.pathname === '/chatbot') {
    return null;
  }

  // Role-based colors and labels - All roles use yellow
  const getRoleConfig = () => {
    switch (userRole) {
      case 'seller':
        return {
          bgColor: 'bg-yellow-600',
          hoverColor: 'hover:bg-yellow-700',
          badgeColor: 'bg-yellow-500',
          badgeColorHex: '#eab308', // yellow-500
          label: 'Seller Assistant'
        };
      case 'buyer':
        return {
          bgColor: 'bg-yellow-600',
          hoverColor: 'hover:bg-yellow-700',
          badgeColor: 'bg-yellow-500',
          badgeColorHex: '#eab308', // yellow-500
          label: 'Buyer Assistant'
        };
      case 'vet':
        return {
          bgColor: 'bg-yellow-600',
          hoverColor: 'hover:bg-yellow-700',
          badgeColor: 'bg-yellow-500',
          badgeColorHex: '#eab308', // yellow-500
          label: 'Vet Assistant'
        };
      default:
        return {
          bgColor: 'bg-yellow-600',
          hoverColor: 'hover:bg-yellow-700',
          badgeColor: 'bg-yellow-500',
          badgeColorHex: '#eab308', // yellow-500
          label: 'Pet Assistant'
        };
    }
  };

  const roleConfig = getRoleConfig();

  const handleClick = () => {
    navigate('/chatbot');
  };

  return (
    <button
      onClick={handleClick}
      className={`
        fixed bottom-6 right-6 z-50
        ${roleConfig.bgColor} ${roleConfig.hoverColor}
        text-white rounded-full shadow-2xl
        p-4 transition-all duration-300
        hover:scale-110 active:scale-95
        flex items-center justify-center
        group
      `}
      style={{
        width: '64px',
        height: '64px',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)'
      }}
      title={`Chat with ${roleConfig.label}`}
      aria-label={`Open ${roleConfig.label}`}
    >
      {/* Main icon */}
      <MdSmartToy className="text-3xl" />
      
      {/* Pulse animation ring */}
      <span
        className={`
          absolute inset-0 rounded-full
          ${roleConfig.bgColor} opacity-75
          animate-ping
        `}
        style={{ animation: 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite' }}
      />
      
      {/* Role badge - appears on hover */}
      <div
        className={`
          absolute right-full mr-3
          ${roleConfig.badgeColor}
          text-white text-xs font-semibold
          rounded-lg px-3 py-1.5
          shadow-xl
          opacity-0 group-hover:opacity-100
          transition-all duration-300
          whitespace-nowrap
          pointer-events-none
        `}
        style={{
          transform: 'translateX(-8px)',
        }}
      >
        {roleConfig.label}
        {/* Arrow pointing to button */}
        <div
          className="absolute left-full top-1/2 -translate-y-1/2"
          style={{
            width: 0,
            height: 0,
            borderTop: '6px solid transparent',
            borderBottom: '6px solid transparent',
            borderLeft: `6px solid ${roleConfig.badgeColorHex}`,
          }}
        />
      </div>
    </button>
  );
};

export default FloatingChatbotButton;

