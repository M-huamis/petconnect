import React from 'react';
import StatCard from '../components/dashboard/StatCard';
import MostSellingCategoryChart from '../components/dashboard/MostSellingCategoryChart';
import PieChart from '../components/dashboard/PieChart';
import SalesChart from '../components/dashboard/SalesChart';
import RevenueChart from '../components/dashboard/RevenueChart';
import NewCustomersAnalysis from '../components/dashboard/NewCustomersAnalysis';
import LowStockAlerts from '../components/dashboard/LowStockAlerts';
import { useSellerDashboard } from '../hooks/dashboard/useSellerDashboard';

export default function SellerDashboard() {
  const {
    seller,
    products,
    orders,
    inquiries,
    loading,
    error,
    totals,
    salesByType,
    currentMonthData,
    navigate,
    handleCreateProduct,
    handleDeleteProduct
  } = useSellerDashboard();

  if (loading) return <div className="p-10 text-center">Loading your dashboard...</div>;
  if (error) return <div className="p-10 text-center text-red-600">{error}</div>;

  return (
    <div className="p-6 space-y-6" style={{ overflow: 'visible' }}>
      {/* Header */}
      <div className="rounded-2xl border border-yellow-200 bg-gradient-to-r from-yellow-200 to-yellow-100 p-6 shadow-sm relative" style={{ overflow: 'visible' }}>
        <div className="flex items-center justify-between gap-4 relative" style={{ overflow: 'visible' }}>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-yellow-700" style={{ fontFamily: "'Baloo 2', cursive" }}>Welcome back</div>
            <div className="text-2xl md:text-3xl font-extrabold text-yellow-900 mt-1" style={{ fontFamily: "'Baloo 2', cursive" }}>{seller?.name}</div>
            <div className="text-yellow-700/80 mt-2" style={{ fontFamily: "'Baloo 2', cursive" }}>Accurate sales and inventory below.</div>
          </div>
          <div className="hidden md:block absolute right-0" style={{ top: '48%', transform: 'translateY(-50%)', zIndex: 10 }}>
            <img 
              src="/shop.png"
              alt="Shop" 
              className="object-contain"
              style={{ 
                height: '400px', 
                width: 'auto', 
                maxWidth: '250px',
                display: 'block'
              }}
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard 
          icon="🧾" 
          label="Total Sales" 
          value={totals.sales}
          onClick={() => navigate('/seller/inquiries')}
        />
        <StatCard 
          icon="🐾" 
          label="Pets" 
          value={totals.petsCount}
          onClick={() => navigate('/pets')}
        />
        <StatCard 
          icon="📦" 
          label="Products" 
          value={totals.productsCount}
          onClick={() => navigate('/store')}
        />
        <StatCard 
          icon="🛎️" 
          label="Services" 
          value={totals.servicesCount}
          onClick={() => navigate('/services')}
        />
        <StatCard 
          icon="⏳" 
          label="Pending Orders" 
          value={totals.pendingOrders}
          onClick={() => navigate('/seller/inquiries')}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white p-6 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="text-sm font-bold text-yellow-700 uppercase tracking-wide" style={{ fontFamily: "'Baloo 2', cursive" }}>Sales Analytics</div>
              <div className="text-xl font-extrabold text-yellow-900" style={{ fontFamily: "'Baloo 2', cursive" }}>Most Selling Category</div>
            </div>
            <div className="text-2xl">📊</div>
          </div>
          <MostSellingCategoryChart data={salesByType} />
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="text-sm font-bold text-yellow-700 uppercase tracking-wide" style={{ fontFamily: "'Baloo 2', cursive" }}>Sales Breakdown</div>
              <div className="text-xl font-extrabold text-yellow-900" style={{ fontFamily: "'Baloo 2', cursive" }}>By Category</div>
            </div>
            <div className="text-2xl">🥧</div>
          </div>
          <PieChart data={salesByType} />
        </div>
      </div>

      {/* Real-time Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white p-6 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="text-sm font-bold text-yellow-700 uppercase tracking-wide" style={{ fontFamily: "'Baloo 2', cursive" }}>Real-time Analytics</div>
              <div className="text-xl font-extrabold text-yellow-900" style={{ fontFamily: "'Baloo 2', cursive" }}>Sales (This Month)</div>
            </div>
            <div className="text-2xl">📊</div>
          </div>
          <SalesChart currentMonthData={currentMonthData} />
          <div className="mt-4 bg-gradient-to-br from-blue-50 to-blue-100 p-3 rounded-lg border border-blue-200 shadow-sm">
            <div className="flex items-center justify-between mb-1">
              <div className="font-semibold text-blue-800 text-xs">Total Sales</div>
              <div className="w-6 h-6 rounded-lg bg-blue-200 flex items-center justify-center">
                <span className="text-blue-700 text-sm">📊</span>
              </div>
            </div>
            <div className="text-xl font-extrabold text-blue-900">
              {currentMonthData.sales.toLocaleString()}
              <span className="text-xs font-normal text-blue-700 ml-1">units</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="text-sm font-bold text-yellow-700 uppercase tracking-wide" style={{ fontFamily: "'Baloo 2', cursive" }}>Real-time Analytics</div>
              <div className="text-xl font-extrabold text-yellow-900" style={{ fontFamily: "'Baloo 2', cursive" }}>Revenue (This Month)</div>
            </div>
            <div className="text-2xl">💰</div>
          </div>
          <RevenueChart currentMonthData={currentMonthData} />
          <div className="mt-4 bg-gradient-to-br from-emerald-50 to-emerald-100 p-3 rounded-lg border border-emerald-200 shadow-sm">
            <div className="flex items-center justify-between mb-1">
              <div className="font-semibold text-emerald-800 text-xs">Total Revenue</div>
              <div className="w-6 h-6 rounded-lg bg-emerald-200 flex items-center justify-center">
                <span className="text-emerald-700 text-sm">💰</span>
              </div>
            </div>
            <div className="text-xl font-extrabold text-emerald-900">
              Rs {currentMonthData.revenue.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* New Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white p-6 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="text-sm font-bold text-yellow-700 uppercase tracking-wide" style={{ fontFamily: "'Baloo 2', cursive" }}>Customer Analytics</div>
              <div className="text-xl font-extrabold text-yellow-900" style={{ fontFamily: "'Baloo 2', cursive" }}>New Customers Analysis</div>
            </div>
            <div className="text-2xl">👥</div>
          </div>
          <NewCustomersAnalysis orders={orders} inquiries={inquiries} />
        </div>

        <div 
          className="rounded-2xl border border-yellow-200 bg-white p-6 shadow-sm cursor-pointer hover:shadow-md transition-all duration-200"
          onClick={() => navigate('/store')}
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="text-sm font-bold text-yellow-700 uppercase tracking-wide" style={{ fontFamily: "'Baloo 2', cursive" }}>Inventory Management</div>
              <div className="text-xl font-extrabold text-yellow-900" style={{ fontFamily: "'Baloo 2', cursive" }}>Low Stock Alerts</div>
            </div>
            <div className="text-2xl">⚠️</div>
          </div>
          <LowStockAlerts products={products} />
          <div className="mt-4 pt-3 border-t border-gray-200">
            <div className="flex items-center justify-between text-xs text-yellow-700">
              <span className="font-medium">Click to manage inventory</span>
              <span className="font-bold">→</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
