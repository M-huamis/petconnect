import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatCurrency, formatDateTime } from '../../utils/vetDashboard/vetDashboardHelpers';
import AppointmentStatusBadge from './AppointmentStatusBadge';

const AppointmentManagementPanel = ({
  appointments,
  loading
}) => {
  const navigate = useNavigate();

  const filteredAppointments = useMemo(() => {
    if (!appointments) return [];
    return [...appointments].sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt) : new Date(a.date);
      const dateB = b.createdAt ? new Date(b.createdAt) : new Date(b.date);
      return dateB - dateA;
    });
  }, [appointments]);

  const handleCardClick = (appointmentId) => {
    navigate('/vet/appointments');
  };

  return (
    <div className="rounded-3xl border-2 border-yellow-200 bg-gradient-to-br from-white to-yellow-50/30 p-6 md:p-8 shadow-lg flex flex-col h-[450px]">
      <div className="mb-6 flex-shrink-0">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="text-xs font-bold text-yellow-600 uppercase tracking-wider mb-1" style={{ fontFamily: "'Baloo 2', cursive" }}>Appointment Management</div>
            <div className="text-2xl md:text-3xl font-extrabold text-yellow-900" style={{ fontFamily: "'Baloo 2', cursive" }}>Manage Your Consultations</div>
            <div className="text-sm text-gray-600 mt-1" style={{ fontFamily: "'Baloo 2', cursive" }}>Review and manage all appointment requests</div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        {loading ? (
          <div className="h-48 flex flex-col items-center justify-center text-yellow-700">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600 mb-3"></div>
            <div className="text-sm font-medium">Loading appointments...</div>
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="h-48 flex flex-col items-center justify-center text-gray-500 bg-white/50 rounded-2xl border-2 border-dashed border-yellow-200">
            <span className="text-5xl mb-3">🗓️</span>
            <div className="text-base font-semibold text-gray-700">No appointments found</div>
            <div className="text-sm text-gray-500 mt-1">No appointment requests available</div>
          </div>
        ) : (
          <div className="space-y-3 overflow-y-auto pr-2 custom-scrollbar" style={{ maxHeight: '240px' }}>
            {filteredAppointments.map(appointment => (
              <div
                key={appointment._id}
                onClick={() => handleCardClick(appointment._id)}
                className="bg-white border-2 border-yellow-100 rounded-2xl p-5 hover:border-yellow-300 hover:shadow-md transition-all duration-200 cursor-pointer"
              >
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="h-10 w-10 rounded-full bg-yellow-100 flex items-center justify-center text-yellow-700 font-bold text-sm">
                            {appointment.petName?.[0]?.toUpperCase() || 'P'}
                          </div>
                          <div>
                            <div className="text-base font-bold text-gray-900">
                              {appointment.petName || 'Pet Consultation'}
                            </div>
                            <div className="text-xs text-gray-600 font-medium">
                              {appointment.user?.name || 'Client'} · {appointment.user?.email || ''}
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600">
                          <div className="flex items-center gap-1">
                            <span className="text-yellow-600">📅</span>
                            <span className="font-medium">{formatDateTime(appointment.date)}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="text-purple-600">💰</span>
                            <span className="font-semibold text-purple-700">{formatCurrency(appointment.fee)}</span>
                          </div>
                          {appointment.petType && (
                            <div className="flex items-center gap-1">
                              <span className="text-blue-600">🐾</span>
                              <span className="capitalize">{appointment.petType}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <AppointmentStatusBadge status={appointment.status} />
                      </div>
                    </div>
                    
                    {appointment.notes && (
                      <div className="mt-3 bg-yellow-50/80 border border-yellow-200 rounded-xl px-4 py-3">
                        <div className="text-xs font-semibold text-yellow-800 mb-1">Notes:</div>
                        <div className="text-sm text-gray-700 leading-relaxed">{appointment.notes}</div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AppointmentManagementPanel;


