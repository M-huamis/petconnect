import React from 'react';
import { MdLocalHospital } from 'react-icons/md';

const EmptyState = ({ activeFilter }) => {
  return (
    <div className="bg-white border border-yellow-100 rounded-2xl shadow-sm p-12 text-center">
      <MdLocalHospital className="text-5xl text-gray-300 mx-auto mb-3" />
      <h3 className="text-lg font-semibold text-gray-800 mb-1">No appointments in this view</h3>
      <p className="text-sm text-gray-500">
        {activeFilter === 'all' 
          ? 'You have no appointments yet. New appointment requests will appear here automatically.'
          : `No ${activeFilter} appointments found.`}
      </p>
    </div>
  );
};

export default EmptyState;

