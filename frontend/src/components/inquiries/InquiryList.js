import React from 'react';
import { MdPets, MdErrorOutline } from 'react-icons/md';
import InquiryCard from './InquiryCard';

const InquiryList = ({
  loading,
  error,
  filteredInquiries,
  deleting,
  onDeleteInquiry,
  isCancelling
}) => {
  return (
    <>
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 flex items-center gap-2">
          <MdErrorOutline className="text-xl" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="bg-white border border-yellow-100 rounded-2xl shadow-sm p-12 text-center">
          <div className="flex items-center justify-center gap-2 text-yellow-700">
            <span className="h-2.5 w-2.5 rounded-full bg-yellow-400 animate-pulse" />
            <span className="text-sm font-medium">Loading your inquiries...</span>
          </div>
        </div>
      ) : filteredInquiries.length === 0 ? (
        <div className="bg-white border border-yellow-100 rounded-2xl shadow-sm p-12 text-center">
          <MdPets className="text-5xl text-gray-300 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-gray-800 mb-1" style={{ fontFamily: "'Baloo 2', cursive" }}>No inquiries in this view</h3>
          <p className="text-sm text-gray-500" style={{ fontFamily: "'Baloo 2', cursive" }}>
            Start by placing a request on a pet, product, or service. Once sellers respond, you'll see updates appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredInquiries.map((inquiry) => (
            <InquiryCard
              key={inquiry._id}
              inquiry={inquiry}
              onDelete={onDeleteInquiry}
              isDeleting={deleting}
              isCancelling={(id) => isCancelling('appointment', id)}
            />
          ))}
        </div>
      )}

      {/* Filter Buttons - moved to main file */}
    </>
  );
};

export default InquiryList;

