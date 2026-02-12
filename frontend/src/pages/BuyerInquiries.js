import React from 'react';
import { MdRefresh, MdDelete } from 'react-icons/md';
import { useBuyerInquiries } from '../hooks/inquiries/useBuyerInquiries';
import InquiryList from '../components/inquiries/InquiryList';
import UpcomingActivities from '../components/inquiries/UpcomingActivities';

const BuyerInquiries = () => {
  const {
    // State
    loading,
    error,
    activeFilter,
    setActiveFilter,
    lastUpdated,
    deleting,
    viewMode,
    upcomingLoading,
    upcomingError,
    upcomingFilter,
    setUpcomingFilter,
    unratedAppointmentsCount,
    completedAppointmentsForRating,
    // Computed
    filteredInquiries,
    activeCounts,
    pendingActivitiesCount,
    pendingServices,
    pendingProductRequests,
    pendingPetRequests,
    pendingOtherInquiries,
    pendingAppointments,
    cancellableOrders,
    pendingCounts,
    // Handlers
    fetchInquiries,
    handleDeleteFiltered,
    handleDeleteAppointment,
    handleCancelAppointment,
    handleCancelOrder,
    handleCancelInquiry,
    handleDeleteSingleInquiry,
    handleModeChange,
    isCancelling
  } = useBuyerInquiries();

  return (
    <div className="min-h-screen py-8 px-4" style={{ background: 'linear-gradient(to bottom right, #FAF9F6, #FAF9F6)' }}>
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900" style={{ fontFamily: "'Baloo 2', cursive" }}>Inquiries</h1>
            <p className="text-gray-600 mt-1 text-sm" style={{ fontFamily: "'Baloo 2', cursive" }}>
              Track your pet purchases, adoptions, services, and product orders. You'll see live status updates whenever sellers respond.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {lastUpdated && (
              <span className="text-xs text-gray-500">
                Updated {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            )}
            <button
              onClick={fetchInquiries}
              className="inline-flex items-center justify-center w-8 h-8 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg shadow-sm transition-colors"
              title="Refresh"
            >
              <MdRefresh className="text-lg" />
            </button>
            {filteredInquiries.length > 0 && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleDeleteFiltered(null);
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
          </div>
        </div>

        {/* Filter Buttons */}
        {viewMode === 'inquiries' && (
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors border ${
                activeFilter === 'all'
                  ? 'bg-yellow-600 text-white border-yellow-600 shadow-sm'
                  : 'bg-white text-gray-700 border-gray-200 hover:border-yellow-300 hover:text-yellow-700'
              }`}
            >
              <span style={{ fontFamily: "'Baloo 2', cursive" }}>All</span>
              <span className={`ml-2 text-xs font-semibold ${
                activeFilter === 'all' ? 'text-yellow-100' : 'text-gray-400'
              }`} style={{ fontFamily: "'Baloo 2', cursive" }}>
                {activeCounts.all}
              </span>
            </button>
            
            <button
              onClick={() => handleModeChange('upcoming')}
              className="px-4 py-2 rounded-full text-sm font-medium transition-colors border bg-white text-gray-700 border-gray-200 hover:border-yellow-300 hover:text-yellow-700"
              style={{ fontFamily: "'Baloo 2', cursive" }}
            >
              Pending
              <span className="ml-2 text-xs font-semibold text-gray-400">
                {pendingActivitiesCount}
              </span>
            </button>

            <button
              onClick={() => setActiveFilter('completed')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors border ${
                activeFilter === 'completed'
                  ? 'bg-yellow-600 text-white border-yellow-600 shadow-sm'
                  : 'bg-white text-gray-700 border-gray-200 hover:border-yellow-300 hover:text-yellow-700'
              }`}
            >
              <span style={{ fontFamily: "'Baloo 2', cursive" }}>Completed</span>
              <span className={`ml-2 text-xs font-semibold ${
                activeFilter === 'completed' ? 'text-yellow-100' : 'text-gray-400'
              }`} style={{ fontFamily: "'Baloo 2', cursive" }}>
                {activeCounts.completed}
              </span>
            </button>

            <button
              onClick={() => setActiveFilter('cancelled')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors border ${
                activeFilter === 'cancelled'
                  ? 'bg-yellow-600 text-white border-yellow-600 shadow-sm'
                  : 'bg-white text-gray-700 border-gray-200 hover:border-yellow-300 hover:text-yellow-700'
              }`}
              style={{ fontFamily: "'Baloo 2', cursive" }}
            >
              Cancelled
              <span className={`ml-2 text-xs font-semibold ${
                activeFilter === 'cancelled' ? 'text-yellow-100' : 'text-gray-400'
              }`}>
                {activeCounts.cancelled}
              </span>
            </button>
          </div>
        )}

        {/* Main Content */}
        {viewMode === 'inquiries' ? (
          <InquiryList
            loading={loading}
            error={error}
            filteredInquiries={filteredInquiries}
            deleting={deleting}
            onDeleteInquiry={handleDeleteSingleInquiry}
            isCancelling={isCancelling}
          />
        ) : (
          <UpcomingActivities
            upcomingFilter={upcomingFilter}
            setUpcomingFilter={setUpcomingFilter}
            pendingCounts={pendingCounts}
            pendingAppointments={pendingAppointments}
            completedAppointmentsForRating={completedAppointmentsForRating}
            unratedAppointmentsCount={unratedAppointmentsCount}
            pendingServices={pendingServices}
            cancellableOrders={cancellableOrders}
            pendingProductRequests={pendingProductRequests}
            pendingPetRequests={pendingPetRequests}
            pendingOtherInquiries={pendingOtherInquiries}
            onModeChange={handleModeChange}
            onCancelAppointment={handleCancelAppointment}
            onCancelInquiry={handleCancelInquiry}
            onCancelOrder={handleCancelOrder}
            isCancelling={isCancelling}
            upcomingLoading={upcomingLoading}
            upcomingError={upcomingError}
          />
        )}
      </div>
    </div>
  );
};

export default BuyerInquiries;
