import React from 'react';
import { APPOINTMENT_FILTERS } from '../../utils/vet/appointmentConstants';

const AppointmentFilterButtons = ({ activeFilter, setActiveFilter, activeCounts }) => {
  return (
    <div className="flex flex-wrap items-center gap-2 mb-6">
      {APPOINTMENT_FILTERS.map(filter => (
        <button
          key={filter.key}
          onClick={() => setActiveFilter(filter.key)}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors border ${
            activeFilter === filter.key
              ? 'bg-yellow-600 text-white border-yellow-600 shadow-sm'
              : 'bg-white text-gray-700 border-gray-200 hover:border-yellow-300 hover:text-yellow-700'
          }`}
        >
          {filter.label}
          <span className={`ml-2 text-xs font-semibold ${
            activeFilter === filter.key ? 'text-yellow-100' : 'text-gray-400'
          }`}>
            {activeCounts[filter.key]}
          </span>
        </button>
      ))}
    </div>
  );
};

export default AppointmentFilterButtons;

