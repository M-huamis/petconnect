import React from 'react';
import StatCard from '../components/dashboard/StatCard';
import SpendingChart from '../components/buyer/SpendingChart';
import OrdersChart from '../components/buyer/OrdersChart';
import PurchaseCategoryChart from '../components/buyer/PurchaseCategoryChart';
import BuyerPieChart from '../components/buyer/BuyerPieChart';
import { useBuyerDashboard } from '../hooks/buyer/useBuyerDashboard';
import { formatCurrency } from '../utils/buyer/buyerHelpers';

export default function BuyerDashboard() {
  const {
    buyer,
    appointments,
    orders,
    loading,
    error,
    navigate,
    currentMonthData,
    totals,
    spendingByCategory,
    purchasesByCategory
  } = useBuyerDashboard();

  if (loading) return <div className="p-10 text-center">Loading your dashboard...</div>;
  if (error) return <div className="p-10 text-center text-red-600">{error}</div>;

  return (
    <div className="p-6 space-y-6" style={{ overflow: 'visible' }}>
      {/* Welcome Section */}
      <div className="rounded-2xl border border-yellow-200 bg-gradient-to-r from-yellow-200 to-yellow-100 p-6 shadow-sm relative" style={{ overflow: 'visible' }}>
        <div className="flex items-center justify-between gap-4 relative">
          <div className="flex-1 min-w-0 pr-4 md:pr-0">
            <div className="text-sm font-bold text-yellow-700" style={{ fontFamily: "'Baloo 2', cursive" }}>Welcome back</div>
            <div className="text-2xl md:text-3xl font-black text-yellow-900 mt-1" style={{ fontFamily: "'Baloo 2', cursive" }}>{buyer?.name}</div>
            <div className="text-yellow-700/80 mt-2" style={{ fontFamily: "'Baloo 2', cursive" }}>Your purchase history and activity are up-to-date below.</div>
          </div>
          <div className="hidden md:block absolute right-0" style={{ top: '50%', transform: 'translateY(-50%)', zIndex: 10 }}>
            <img 
              src="/buyer1.png" 
              alt="Buyer" 
              className="object-contain rounded-lg"
              style={{ 
                height: '185px', 
                width: 'auto', 
                maxWidth: '260px'
              }}
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          icon="💰" 
          label="Total Spent" 
          value={formatCurrency(totals.totalSpending)}
          onClick={() => navigate('/buyer/inquiries')}
        />
        <StatCard 
          icon="🛒" 
          label="Total Orders" 
          value={totals.totalOrders}
          onClick={() => navigate('/buyer/inquiries')}
        />
        <StatCard 
          icon="📅" 
          label="Appointments" 
          value={totals.totalAppointments}
          onClick={() => navigate('/my-appointments')}
        />
        <StatCard 
          icon="⏰" 
          label="Upcoming" 
          value={totals.upcomingAppointments}
          onClick={() => navigate('/buyer/inquiries?view=upcoming')}
        />
      </div>

      {/* Purchase Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-white p-6 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="text-sm font-bold text-gray-600 uppercase tracking-wide" style={{ fontFamily: "'Baloo 2', cursive" }}>Purchase Analytics</div>
              <div className="text-xl font-extrabold text-gray-800" style={{ fontFamily: "'Baloo 2', cursive" }}>Purchases by Category</div>
            </div>
            <div className="text-2xl">📊</div>
          </div>
          <PurchaseCategoryChart data={purchasesByCategory} />
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="text-sm font-bold text-gray-600 uppercase tracking-wide" style={{ fontFamily: "'Baloo 2', cursive" }}>Spending Breakdown</div>
              <div className="text-xl font-extrabold text-gray-800" style={{ fontFamily: "'Baloo 2', cursive" }}>By Category</div>
            </div>
            <div className="text-2xl">🥧</div>
          </div>
          <BuyerPieChart data={spendingByCategory} />
        </div>
      </div>

      {/* Real-time Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-white p-6 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="text-sm font-bold text-gray-600 uppercase tracking-wide" style={{ fontFamily: "'Baloo 2', cursive" }}>Real-time Analytics</div>
              <div className="text-xl font-extrabold text-gray-800" style={{ fontFamily: "'Baloo 2', cursive" }}>Spending (This Month)</div>
            </div>
            <div className="text-2xl">💰</div>
          </div>
          <SpendingChart currentMonthData={currentMonthData} />
          <div className="mt-4 bg-gradient-to-br from-slate-50 to-slate-100 p-3 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-1">
              <div className="font-semibold text-slate-700 text-xs">Total Spending</div>
              <div className="w-6 h-6 rounded-lg bg-slate-200 flex items-center justify-center">
                <span className="text-slate-600 text-sm">💰</span>
              </div>
            </div>
            <div className="text-xl font-extrabold text-slate-800">
              {formatCurrency(currentMonthData.spending)}
            </div>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="text-sm font-bold text-gray-600 uppercase tracking-wide" style={{ fontFamily: "'Baloo 2', cursive" }}>Real-time Analytics</div>
              <div className="text-xl font-extrabold text-gray-800" style={{ fontFamily: "'Baloo 2', cursive" }}>Orders (This Month)</div>
            </div>
            <div className="text-2xl">📦</div>
          </div>
          <OrdersChart currentMonthData={currentMonthData} />
          <div className="mt-4 bg-gradient-to-br from-indigo-50 to-indigo-100 p-3 rounded-xl border border-indigo-200 shadow-sm">
            <div className="flex items-center justify-between mb-1">
              <div className="font-semibold text-indigo-700 text-xs">Total Orders</div>
              <div className="w-6 h-6 rounded-lg bg-indigo-200 flex items-center justify-center">
                <span className="text-indigo-600 text-sm">📦</span>
              </div>
            </div>
            <div className="text-xl font-extrabold text-indigo-800">
              {currentMonthData.ordersCount}
              <span className="text-xs font-normal text-indigo-600 ml-1">orders</span>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
