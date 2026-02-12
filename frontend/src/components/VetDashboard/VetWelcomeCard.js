import React from 'react';

const VetWelcomeCard = ({ vet }) => {
  return (
    <div className="rounded-2xl border border-yellow-200 bg-gradient-to-r from-yellow-200 to-yellow-100 p-6 shadow-sm relative" style={{ overflow: 'visible' }}>
      <div className="flex items-center justify-between gap-4 relative" style={{ overflow: 'visible' }}>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-bold text-yellow-700" style={{ fontFamily: "'Baloo 2', cursive" }}>Welcome back</div>
          <div className="text-2xl md:text-3xl font-black text-yellow-900 mt-1" style={{ fontFamily: "'Baloo 2', cursive" }}>{vet?.fullName || vet?.name || 'Doctor'}</div>
          <div className="text-yellow-700/80 mt-2" style={{ fontFamily: "'Baloo 2', cursive" }}>Your practice overview and appointments are up-to-date below.</div>
        </div>
        <div className="hidden md:block absolute right-0" style={{ top: '37%', transform: 'translateY(-50%)', zIndex: 10 }}>
          <img 
            src="/doctor.png"
            alt="Doctor" 
            className="object-contain"
            style={{ 
              height: '350px', 
              width: 'auto', 
              maxWidth: '200px',
              display: 'block'
            }}
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>
    </div>
  );
};

export default VetWelcomeCard; 
