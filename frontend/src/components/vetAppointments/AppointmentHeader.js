import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MdRefresh, MdDelete } from 'react-icons/md';

const AppointmentHeader = ({ lastUpdated, onRefresh, onDeleteAll, hasAppointments, deleting }) => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
      <div>
        <div className="text-xs font-bold text-yellow-600 uppercase tracking-wider mb-1">Vet Portal</div>
        <h1 className="text-3xl font-bold text-gray-900">Appointments Management</h1>
        <p className="text-gray-600 mt-1 text-sm">
          Review, approve, and manage all your consultation appointments. Update status and track progress.
        </p>
      </div>
      <div className="flex items-center gap-3">
        {lastUpdated && (
          <span className="text-xs text-gray-500">
            Updated {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
        )}
        <button
          onClick={onRefresh}
          className="inline-flex items-center justify-center w-8 h-8 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg shadow-sm transition-colors"
          title="Refresh"
        >
          <MdRefresh className="text-lg" />
        </button>
        {hasAppointments && (
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onDeleteAll();
            }}
            disabled={deleting}
            className={`inline-flex items-center justify-center w-8 h-8 rounded-lg border transition-colors ${
              deleting
                ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                : 'bg-white text-red-600 border-red-200 hover:bg-red-50'
            }`}
            title="Delete All"
          >
            <MdDelete className="text-lg" />
          </button>
        )}
        <button
          onClick={() => navigate('/vet-dashboard')}
          className="inline-flex items-center justify-center w-8 h-8 border-2 border-yellow-300 rounded-lg text-yellow-800 bg-white hover:bg-yellow-50 hover:border-yellow-400 transition-all shadow-sm hover:shadow-md"
          title="Back to Dashboard"
        >
          ←
        </button>
      </div>
    </div>
  );
};

export default AppointmentHeader;

