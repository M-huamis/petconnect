import React, { useMemo } from 'react';

const ConsultationPerformanceMeter = ({ appointments }) => {
  const metrics = useMemo(() => {
    if (!appointments || appointments.length === 0) {
      return {
        total: 0,
        completed: 0,
        pending: 0,
        cancelled: 0,
        completionRate: 0,
        averagePerDay: 0,
      };
    }

    // Exclude buyer-cancelled appointments from total for completion rate calculation
    const relevantAppointments = appointments.filter(appt => 
      appt.status !== 'cancelled' || appt.cancelledBy === 'vet'
    );
    
    const total = relevantAppointments.length;
    const completed = relevantAppointments.filter(appt => appt.status === 'completed').length;
    const pending = relevantAppointments.filter(appt => ['pending', 'contacted', 'confirmed'].includes(appt.status)).length;
    const cancelled = appointments.filter(appt => appt.status === 'cancelled' && appt.cancelledBy === 'vet').length; // Only count vet-cancelled
    const completionRate = total > 0 ? ((completed / total) * 100).toFixed(1) : 0;

    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const recentAppointments = appointments.filter(appt => {
      const apptDate = new Date(appt.date);
      return apptDate >= thirtyDaysAgo;
    });
    const averagePerDay = (recentAppointments.length / 30).toFixed(1);

    return {
      total,
      completed,
      pending,
      cancelled,
      completionRate: parseFloat(completionRate),
      averagePerDay: parseFloat(averagePerDay),
    };
  }, [appointments]);

  const completionPercentage = metrics.completionRate;
  const circumference = 2 * Math.PI * 50;
  const offset = circumference - (completionPercentage / 100) * circumference;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="text-xs font-bold text-yellow-700 uppercase tracking-wide" style={{ fontFamily: "'Baloo 2', cursive" }}>Performance</div>
          <div className="text-lg font-extrabold text-yellow-900" style={{ fontFamily: "'Baloo 2', cursive" }}>Consultation Stats</div>
        </div>
        <div className="text-2xl">📊</div>
      </div>

      <div className="flex items-center justify-center mb-4">
        <div className="relative w-32 h-32">
          <svg className="transform -rotate-90 w-32 h-32" viewBox="0 0 120 120">
            <circle
              cx="60"
              cy="60"
              r="50"
              fill="none"
              stroke="#fef3c7"
              strokeWidth="8"
              className="opacity-30"
            />
            <circle
              cx="60"
              cy="60"
              r="50"
              fill="none"
              stroke="#f59e0b"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-2xl font-extrabold text-yellow-900" style={{ fontFamily: "'Baloo 2', cursive" }}>{completionPercentage}%</div>
            <div className="text-[10px] font-semibold text-yellow-700 mt-0.5" style={{ fontFamily: "'Baloo 2', cursive" }}>Completion</div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center gap-1 flex-nowrap overflow-x-auto pb-1 scrollbar-hide">
        <div className="flex-shrink-0 bg-yellow-50 border border-yellow-200 rounded-lg px-2 py-1 text-center min-w-[60px]">
          <div className="text-[8px] font-semibold text-yellow-700 leading-tight" style={{ fontFamily: "'Baloo 2', cursive" }}>Total</div>
          <div className="text-xs font-extrabold text-yellow-900 leading-tight" style={{ fontFamily: "'Baloo 2', cursive" }}>{metrics.total}</div>
        </div>
        <div className="flex-shrink-0 bg-green-50 border border-green-200 rounded-lg px-2 py-1 text-center min-w-[60px]">
          <div className="text-[8px] font-semibold text-green-700 leading-tight" style={{ fontFamily: "'Baloo 2', cursive" }}>Done</div>
          <div className="text-xs font-extrabold text-green-900 leading-tight" style={{ fontFamily: "'Baloo 2', cursive" }}>{metrics.completed}</div>
        </div>
        <div className="flex-shrink-0 bg-blue-50 border border-blue-200 rounded-lg px-2 py-1 text-center min-w-[60px]">
          <div className="text-[8px] font-semibold text-blue-700 leading-tight" style={{ fontFamily: "'Baloo 2', cursive" }}>Pending</div>
          <div className="text-xs font-extrabold text-blue-900 leading-tight" style={{ fontFamily: "'Baloo 2', cursive" }}>{metrics.pending}</div>
        </div>
        <div className="flex-shrink-0 bg-purple-50 border border-purple-200 rounded-lg px-2 py-1 text-center min-w-[60px]">
          <div className="text-[8px] font-semibold text-purple-700 leading-tight" style={{ fontFamily: "'Baloo 2', cursive" }}>Avg/Day</div>
          <div className="text-xs font-extrabold text-purple-900 leading-tight" style={{ fontFamily: "'Baloo 2', cursive" }}>{metrics.averagePerDay}</div>
        </div>
      </div>
    </div>
  );
};

export default ConsultationPerformanceMeter;


