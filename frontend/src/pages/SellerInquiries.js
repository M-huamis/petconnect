import React from 'react';
import { MdRefresh, MdDelete, MdPets } from 'react-icons/md';
import { useSellerInquiries } from '../hooks/inquiries/useSellerInquiries';
import InquirySummaryCards from '../components/inquiries/seller/InquirySummaryCards';
import InquiryDetailView from '../components/inquiries/seller/InquiryDetailView';
import SellerInquiryList from '../components/inquiries/seller/SellerInquiryList';

const SellerInquiries = () => {
  const {
    inquiries,
    loading,
    error,
    selectedInquiry,
    setSelectedInquiry,
    activeFilter,
    setActiveFilter,
    lastUpdated,
    deleting,
    inquirySummary,
    filteredInquiries,
    fetchInquiries,
    handleDeleteInquiry,
    handleDeleteAllCompleted,
    updateInquiryStatus
  } = useSellerInquiries();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'linear-gradient(to bottom right, #FAF9F6, #FAF9F6)' }}>
        <div className="text-xl text-yellow-900">Loading inquiries...</div>
      </div>
    );
  }

  if (selectedInquiry) {
    return (
      <InquiryDetailView 
        inquiry={selectedInquiry} 
        onBack={() => setSelectedInquiry(null)}
        onStatusUpdate={updateInquiryStatus}
        onDelete={handleDeleteInquiry}
      />
    );
  }

  return (
    <div className="min-h-screen py-8 px-4" style={{ background: 'linear-gradient(to bottom right, #FAF9F6, #FAF9F6)' }}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2" style={{ fontFamily: "'Baloo 2', cursive" }}>Order Inquiries</h1>
              <p className="text-gray-600" style={{ fontFamily: "'Baloo 2', cursive" }}>View and manage all orders and inquiries (Pets, Products, Services, Adoption, Lost & Found)</p>
            </div>
            <div className="flex items-center gap-3">
              {lastUpdated && (
                <span className="text-xs text-gray-500">
                  Updated {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </span>
              )}
              <button
                onClick={fetchInquiries}
                className="flex items-center gap-2 px-3 py-2 bg-yellow-600 hover:bg-yellow-700 text-white text-sm font-semibold rounded-lg shadow-sm transition-colors"
              >
                <MdRefresh className="text-lg" />
                Refresh
              </button>
              {inquiries.length > 0 && inquiries.some(i => i.status !== 'pending') && (
                <button
                  onClick={handleDeleteAllCompleted}
                  className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold text-sm transition-colors shadow-sm"
                  title="Delete all non-pending inquiries (completed, cancelled, contacted)"
                >
                  <MdDelete className="text-lg" />
                  Delete All
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <InquirySummaryCards
          summary={inquirySummary}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
        />

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Inquiries List */}
        {filteredInquiries.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-md p-12 text-center border border-yellow-200">
            <MdPets className="text-6xl text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No inquiries in this view</h3>
            <p className="text-gray-500">Change the filter to see other inquiries. Updates from buyers will appear automatically.</p>
          </div>
        ) : (
          <SellerInquiryList
            inquiries={filteredInquiries}
            onSelect={setSelectedInquiry}
            onDelete={handleDeleteInquiry}
            deleting={deleting}
          />
        )}
      </div>
    </div>
  );
};

export default SellerInquiries;
