import React from 'react';
import { MdRefresh } from 'react-icons/md';
import { useAdminDashboard } from '../hooks/admin/useAdminDashboard';
import StatsCards from '../components/admin/StatsCards';
import UserGrowthChart from '../components/admin/UserGrowthChart';
import PurchaseAnalyticsChart from '../components/admin/PurchaseAnalyticsChart';
import ActivityChart from '../components/admin/ActivityChart';
import CategoryChart from '../components/admin/CategoryChart';

const AdminDashboard = () => {
  const { stats, analytics, loading, error, fetchAllData } = useAdminDashboard();

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <MdRefresh className="w-12 h-12 text-yellow-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900" style={{ fontFamily: "'Baloo 2', cursive" }}>Admin Dashboard</h1>
          <p className="text-gray-600 mt-1" style={{ fontFamily: "'Baloo 2', cursive" }}>Overall analytics and insights for PetConnect</p>
        </div>
        <button
          onClick={fetchAllData}
          className="flex items-center gap-2 px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-semibold transition-colors"
        >
          <MdRefresh className="w-5 h-5" />
          Refresh Data
        </button>
      </div>

      <StatsCards stats={stats} />

      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <UserGrowthChart data={analytics.userGrowth || []} />
          <PurchaseAnalyticsChart data={analytics.purchaseByCategory || []} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ActivityChart 
            ordersData={analytics.ordersData || []} 
            appointmentsData={analytics.appointmentsData || []} 
          />
          <CategoryChart data={analytics.categoryBreakdown || []} />
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
