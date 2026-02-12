import React from 'react';

const StatCard = ({ icon, label, value, accent = 'yellow', subtitle }) => {
  const accentStyles = {
    yellow: 'bg-yellow-100 text-yellow-700',
    green: 'bg-green-100 text-green-700',
    pink: 'bg-pink-100 text-pink-700',
    purple: 'bg-purple-100 text-purple-700',
    blue: 'bg-blue-100 text-blue-700',
    indigo: 'bg-indigo-100 text-indigo-700',
  };
  const badgeClass = accentStyles[accent] || accentStyles.yellow;

  const isCurrency = typeof value === 'string' && (value.includes('Rs') || value.includes('$') || value.includes('PKR'));
  
  return (
    <div className="rounded-2xl border border-yellow-200 bg-white p-4 sm:p-5 shadow-sm overflow-hidden w-full max-w-full">
      <div className="flex items-start gap-3 min-w-0 w-full">
        <div className={`h-10 w-10 flex-shrink-0 flex items-center justify-center rounded-lg text-xl ${badgeClass}`}>
          {icon}
        </div>
        <div className="flex-1 min-w-0 overflow-hidden max-w-full">
          <div className="text-xs sm:text-sm text-yellow-700 font-semibold truncate mb-1 whitespace-nowrap" style={{ fontFamily: "'Baloo 2', cursive" }}>{label}</div>
          <div className={`text-yellow-900 font-extrabold leading-tight ${isCurrency ? 'text-base sm:text-lg md:text-xl' : 'text-lg sm:text-xl md:text-2xl'} break-words overflow-wrap-break-word`} style={{ fontFamily: "'Baloo 2', cursive" }}>
            {String(value)}
          </div>
          {subtitle && (
            <div className="text-xs text-gray-500 opacity-60 mt-1">
              {subtitle}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StatCard;


