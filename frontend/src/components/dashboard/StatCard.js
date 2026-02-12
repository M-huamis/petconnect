import React from 'react';

const StatCard = ({ icon, label, value, onClick }) => {
  const cardContent = (
    <div className="flex items-center gap-3">
      <div className="h-10 w-10 flex items-center justify-center rounded-lg bg-yellow-100 text-xl">{icon}</div>
      <div>
        <div className="text-sm text-yellow-700 font-semibold" style={{ fontFamily: "'Baloo 2', cursive" }}>{label}</div>
        <div className="text-2xl font-extrabold text-yellow-900 leading-tight" style={{ fontFamily: "'Baloo 2', cursive" }}>{value}</div>
      </div>
    </div>
  );

  if (onClick) {
    return (
      <div 
        className="rounded-2xl bg-white p-5 shadow-lg cursor-pointer hover:shadow-xl transition-all duration-200"
        onClick={onClick}
      >
        {cardContent}
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white p-5 shadow-lg">
      {cardContent}
    </div>
  );
};

export default StatCard;

