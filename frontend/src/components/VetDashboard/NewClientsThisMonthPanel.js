import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatDateTime } from '../../utils/vetDashboard/vetDashboardHelpers';

const NewClientsThisMonthPanel = ({ appointments }) => {
  const navigate = useNavigate();
  
  const newClientsThisMonth = useMemo(() => {
    if (!appointments || appointments.length === 0) return [];
    
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const clientMap = new Map();
    
    for (const appt of appointments) {
      const clientId = appt.user?._id || appt.user?.id || appt.user;
      if (!clientId) continue;
      
      const apptDate = new Date(appt.date);
      if (Number.isNaN(apptDate.getTime())) continue;
      
      if (!clientMap.has(clientId)) {
        clientMap.set(clientId, {
          id: clientId,
          name: appt.user?.name || 'Client',
          email: appt.user?.email || '',
          phone: appt.contact || appt.contactNumber || appt.user?.phone || appt.user?.contactNumber || appt.user?.profile?.phone || '',
          firstAppointmentDate: apptDate,
          appointments: [],
        });
      }
      
      const client = clientMap.get(clientId);
      client.appointments.push(appt);
      
      if (apptDate < client.firstAppointmentDate) {
        client.firstAppointmentDate = apptDate;
      }
    }
    
    return Array.from(clientMap.values())
      .filter(client => client.firstAppointmentDate >= startOfMonth)
      .sort((a, b) => b.firstAppointmentDate - a.firstAppointmentDate)
      .slice(0, 5);
  }, [appointments]);

  return (
    <div className="rounded-3xl border-2 border-yellow-200 bg-gradient-to-br from-white to-yellow-50/30 p-6 md:p-8 shadow-lg flex flex-col h-[450px]">
      <div className="mb-6 flex-shrink-0">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="text-xs font-bold text-yellow-600 uppercase tracking-wider mb-1" style={{ fontFamily: "'Baloo 2', cursive" }}>New Clients</div>
            <div className="text-2xl md:text-3xl font-extrabold text-yellow-900" style={{ fontFamily: "'Baloo 2', cursive" }}>This Month</div>
            <div className="text-sm text-gray-600 mt-1" style={{ fontFamily: "'Baloo 2', cursive" }}>New clients who joined this month</div>
          </div>
          <div className="text-4xl md:text-5xl">👥</div>
        </div>
      </div>
      
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        {newClientsThisMonth.length === 0 ? (
          <div className="h-48 flex flex-col items-center justify-center text-gray-500 bg-white/50 rounded-2xl border-2 border-dashed border-yellow-200">
            <span className="text-5xl mb-3">📅</span>
            <div className="text-base font-semibold text-gray-700">No new clients this month</div>
            <div className="text-sm text-gray-500 mt-1">No new clients joined this month</div>
          </div>
        ) : (
          <div className="space-y-3 overflow-y-auto pr-2 custom-scrollbar" style={{ maxHeight: '240px' }}>
            {newClientsThisMonth.map((client) => (
              <div
                key={client.id}
                className="bg-white border-2 border-yellow-100 rounded-2xl p-5 hover:border-yellow-300 hover:shadow-md transition-all duration-200"
              >
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="h-10 w-10 rounded-full bg-yellow-100 flex items-center justify-center text-yellow-700 font-bold text-sm">
                            {client.name[0]?.toUpperCase() || 'C'}
                          </div>
                          <div>
                            <div className="text-base font-bold text-gray-900">
                              {client.name}
                            </div>
                            <div className="text-xs text-gray-600 font-medium">
                              {client.email || 'No email'}
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600">
                          {client.phone && (
                            <div className="flex items-center gap-1">
                              <span className="text-yellow-600">📞</span>
                              <span className="font-medium">{client.phone}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-1">
                            <span className="text-purple-600">📅</span>
                            <span className="font-medium">{formatDateTime(client.firstAppointmentDate)}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="text-blue-600">📋</span>
                            <span className="font-semibold text-blue-700">
                              {client.appointments.length} appointment{client.appointments.length !== 1 ? 's' : ''}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {newClientsThisMonth.length > 0 && (
          <div className="mt-6 pt-6 border-t border-yellow-100 flex-shrink-0">
            <button
              onClick={() => navigate('/vet/clients')}
              className="w-full px-6 py-3 text-sm font-bold text-yellow-700 bg-yellow-50 border-2 border-yellow-200 rounded-xl hover:bg-yellow-100 hover:border-yellow-300 transition-all shadow-sm hover:shadow-md"
            >
              View All Clients
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default NewClientsThisMonthPanel;


