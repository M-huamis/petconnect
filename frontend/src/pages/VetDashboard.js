import React from 'react';
import { useVetDashboard } from '../hooks/vetDashboard/useVetDashboard';
import { formatCurrency } from '../utils/vetDashboard/vetDashboardHelpers';
import StatCard from '../components/VetDashboard/StatCard';
import ConsultationTrendChart from '../components/VetDashboard/ConsultationTrendChart';
import ConsultationPerformanceMeter from '../components/VetDashboard/ConsultationPerformanceMeter';
import AppointmentManagementPanel from '../components/VetDashboard/AppointmentManagementPanel';
import NewClientsThisMonthPanel from '../components/VetDashboard/NewClientsThisMonthPanel';
import VetWelcomeCard from '../components/VetDashboard/VetWelcomeCard';

export default function VetDashboard() {
  const {
    loading,
    overview,
    appointments,
    appointmentsLoading,
    handleFilterChange,
    handleAppointmentAction,
    handleReschedule,
    handleDeleteAppointment
  } = useVetDashboard();

  if (loading || !overview) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 border-4 border-yellow-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 md:p-8" style={{ background: 'linear-gradient(to bottom right, #FAF9F6, #FAF9F6)' }}>
      <div className="max-w-7xl mx-auto space-y-6">
        {overview.vet && <VetWelcomeCard vet={overview.vet} />}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <StatCard icon="📋" label="Total Appointments" value={overview.metrics.totalAppointments || overview.metrics.totalConsultations || 0} />
          <StatCard icon="⏳" label="Upcoming Appointments" value={overview.metrics.upcomingAppointments || 0} accent="purple" />
          <StatCard 
            icon="⭐" 
            label="Average Rating" 
            value={overview.vet?.stats?.averageRating 
              ? Number(overview.vet.stats.averageRating).toFixed(1)
              : 'Not rated yet'
            } 
            accent="green"
            subtitle={overview.vet?.stats?.averageRating ? "out of 5" : null}
          />
          <StatCard icon="💰" label="Monthly Earnings" value={formatCurrency(overview.metrics.earningsThisMonth || 0)} accent="indigo" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-gradient-to-br from-white to-yellow-50/30 p-6 shadow-lg">
            <ConsultationTrendChart data={overview.consultationTrends} />
          </div>
          <div className="rounded-2xl bg-gradient-to-br from-white to-yellow-50/30 p-6 shadow-lg">
            <ConsultationPerformanceMeter appointments={appointments} />
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <AppointmentManagementPanel
            appointments={appointments}
            loading={appointmentsLoading}
          />
          <div className="space-y-4">
            <NewClientsThisMonthPanel appointments={appointments} />
          </div>
        </div>
      </div>
    </div>
  );
}
