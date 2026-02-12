import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdAccessTime, MdLocalHospital, MdCheckCircle, MdCancel } from 'react-icons/md';
import MiniBar from '../dashboard/MiniBar';

const UpcomingAppointmentsAnalysis = ({ appointments }) => {
  const navigate = useNavigate();
  
  const appointmentData = useMemo(() => {
    const now = new Date();
    const last6Months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = d.getFullYear();
      const month = d.getMonth();
      last6Months.push({ key: `${year}-${month}`, label: d.toLocaleString('default', { month: 'short' }) });
    }
    
    const counts = Object.fromEntries(last6Months.map(m => [m.key, 0]));
    
    appointments.forEach(apt => {
      const dateStr = apt.date || apt.createdAt;
      if (!dateStr) return;
      
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return;
      
      const year = d.getFullYear();
      const month = d.getMonth();
      const key = `${year}-${month}`;
      
      if (key in counts) {
        counts[key] += 1;
      }
    });
    
    return last6Months.map(m => ({ label: m.label, value: counts[m.key] }));
  }, [appointments]);
  
  const upcomingAppointments = useMemo(() => {
    const now = new Date();
    return appointments
      .filter(apt => {
        const aptDate = new Date(apt.date);
        return aptDate >= now && apt.status !== 'cancelled';
      })
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(0, 5);
  }, [appointments]);
  
  const pastAppointments = useMemo(() => {
    const now = new Date();
    return appointments
      .filter(apt => {
        const aptDate = new Date(apt.date);
        return aptDate < now || apt.status === 'cancelled';
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5);
  }, [appointments]);

  return (
    <div className="space-y-4">
      {/* Mini Bar Chart */}
      <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
        <div className="text-xs font-semibold text-gray-700 mb-2">Appointments (Last 6 Months)</div>
        <MiniBar data={appointmentData} />
      </div>

      {/* Upcoming Appointments */}
      {upcomingAppointments.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <MdLocalHospital className="text-indigo-600 text-sm" />
              <h4 className="text-xs font-bold text-gray-900">Upcoming ({upcomingAppointments.length})</h4>
            </div>
            <button
              onClick={() => navigate('/appointments')}
              className="text-[10px] text-indigo-600 hover:text-indigo-700 font-medium"
            >
              View All →
            </button>
          </div>
          <div className="space-y-1.5">
            {upcomingAppointments.map((apt, idx) => (
              <div key={apt._id || idx} className="flex items-center justify-between p-2 bg-white rounded-lg border border-gray-200 hover:border-indigo-300 transition-colors">
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] font-semibold text-gray-900 truncate">{apt.petName || 'Pet'}</div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <MdAccessTime className="text-[9px] text-gray-500" />
                    <span className="text-[9px] text-gray-600">
                      {new Date(apt.date).toLocaleDateString('en-PK', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {apt.status === 'confirmed' && (
                    <MdCheckCircle className="text-green-500 text-xs" title="Confirmed" />
                  )}
                  {apt.status === 'cancelled' && (
                    <MdCancel className="text-red-500 text-xs" title="Cancelled" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {upcomingAppointments.length === 0 && (
        <div className="text-center py-4 text-gray-500">
          <MdLocalHospital className="text-2xl mx-auto mb-1 text-gray-300" />
          <div className="text-xs">No upcoming appointments</div>
        </div>
      )}
    </div>
  );
};

export default UpcomingAppointmentsAnalysis;

