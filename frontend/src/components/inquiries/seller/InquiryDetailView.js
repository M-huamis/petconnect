import React, { useState } from 'react';
import { MdArrowBack, MdSchedule, MdCheckCircle, MdCancel, MdDelete } from 'react-icons/md';
import { formatCurrency, getOrderTypeLabel } from '../../../utils/inquiries/sellerInquiryHelpers';

const InquiryDetailView = ({ inquiry, onBack, onStatusUpdate, onDelete }) => {
  const [status, setStatus] = useState(inquiry.status);
  const [updating, setUpdating] = useState(false);

  const handleStatusUpdate = async (newStatus) => {
    setUpdating(true);
    try {
      await onStatusUpdate(inquiry._id, newStatus, inquiry.type);
      setStatus(newStatus);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="min-h-screen py-8 px-4" style={{ background: 'linear-gradient(to bottom right, #FAF9F6, #FAF9F6)' }}>
      <div className="max-w-4xl mx-auto">
        <button
          onClick={onBack}
          className="mb-4 flex items-center gap-2 text-yellow-700 hover:text-yellow-800 transition-colors text-sm font-medium"
        >
          <MdArrowBack className="text-lg" />
          Back to Inquiries
        </button>
        
        <div className="bg-white rounded-3xl shadow-md border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-semibold text-gray-900" style={{ fontFamily: "'Baloo 2', cursive" }}>Inquiry Details</h1>
                <p className="text-sm text-gray-500 mt-1" style={{ fontFamily: "'Baloo 2', cursive" }}>Request #{inquiry._id?.slice(-8)}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                status === 'pending' ? 'bg-gray-100 text-gray-700' :
                status === 'contacted' ? 'bg-blue-100 text-blue-700' :
                status === 'completed' ? 'bg-green-100 text-green-700' :
                'bg-red-100 text-red-700'
              }`}>
                {status?.charAt(0).toUpperCase() + status?.slice(1)}
              </span>
            </div>
          </div>

          <div className="p-6 space-y-5">
            {/* Item Information */}
            <section className="border-b border-gray-200 pb-5">
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-gray-900 mb-3">
                  <span style={{ fontFamily: "'Baloo 2', cursive" }}>
                    {inquiry.orderType === 'service' ? 'Service Information' 
                      : inquiry.orderType === 'product' ? 'Product Information'
                      : inquiry.orderType === 'lostfound' ? 'Lost & Found Information'
                      : 'Pet Information'}
                  </span>
                </h2>
                <div className="flex gap-2 mb-3">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    inquiry.orderType === 'adoption' 
                      ? 'bg-blue-50 text-blue-700'
                      : inquiry.orderType === 'product'
                      ? 'bg-purple-50 text-purple-700'
                      : inquiry.orderType === 'service'
                      ? 'bg-indigo-50 text-indigo-700'
                      : inquiry.orderType === 'lostfound'
                      ? 'bg-pink-50 text-pink-700'
                      : 'bg-green-50 text-green-700'
                  }`}>
                    {getOrderTypeLabel(inquiry.orderType)}
                  </span>
                  {inquiry.type && (
                    <span className="px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-700">
                      {inquiry.type === 'order' ? 'Order' 
                        : inquiry.type === 'booking' ? 'Booking'
                        : 'Inquiry'}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex gap-6">
                {inquiry.pet?.images?.[0] && (
                  <img
                    src={inquiry.pet.images[0]}
                    alt={inquiry.pet.name}
                    className="w-32 h-32 object-cover rounded-lg border border-gray-200"
                  />
                )}
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {inquiry.pet?.name || inquiry.pet?.petName || 'N/A'}
                  </h3>
                  <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                    {(inquiry.pet?.price || inquiry.price) && (
                      <div>
                        <span className="font-medium">Price:</span>{' '}
                        <span className="text-gray-900 font-semibold">
                          {formatCurrency(inquiry.pet?.price || inquiry.price)}
                        </span>
                        {inquiry.quantity && (
                          <span className="text-gray-500 ml-1">(Qty: {inquiry.quantity})</span>
                        )}
                      </div>
                    )}
                    {inquiry.orderType === 'adoption' && !inquiry.pet?.price && (
                      <div>
                        <span className="font-medium">Type:</span>{' '}
                        <span className="text-blue-700 font-semibold">For Adoption</span>
                      </div>
                    )}
                    {inquiry.orderType === 'service' && inquiry.serviceType && (
                      <div>
                        <span className="font-medium">Service Type:</span>{' '}
                        <span className="text-indigo-700">{inquiry.serviceType}</span>
                      </div>
                    )}
                    {inquiry.orderType === 'lostfound' && inquiry.pet?.type && (
                      <div>
                        <span className="font-medium">Type:</span>{' '}
                        <span className="capitalize">{inquiry.pet.type}</span>
                      </div>
                    )}
                    {inquiry.pet?.breed && (
                      <div>
                        <span className="font-medium">Breed:</span> {inquiry.pet.breed}
                      </div>
                    )}
                    {inquiry.pet?.age && (
                      <div>
                        <span className="font-medium">Age:</span> {inquiry.pet.age} years
                      </div>
                    )}
                    {inquiry.pet?.gender && (
                      <div>
                        <span className="font-medium">Gender:</span> {inquiry.pet.gender}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* Buyer Information */}
            <section className="border-b border-gray-200 pb-5">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Buyer Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <span className="text-sm text-gray-600">Name</span>
                  <p className="text-gray-900 font-medium mt-1">{inquiry.buyer?.name || 'N/A'}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Email</span>
                  <p className="mt-1">
                    <a 
                      href={`mailto:${inquiry.buyer?.email}`}
                      className="text-blue-600 hover:underline"
                    >
                      {inquiry.buyer?.email || 'N/A'}
                    </a>
                  </p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Contact Number</span>
                  <p className="mt-1">
                    <a 
                      href={`tel:${inquiry.contactNumber}`}
                      className="text-blue-600 hover:underline"
                    >
                      {inquiry.contactNumber || 'N/A'}
                    </a>
                  </p>
                </div>
                <div>
                  <span className="text-sm text-gray-600">Preferred Time</span>
                  <p className="text-gray-900 mt-1">{inquiry.preferredTime || 'N/A'}</p>
                </div>
              </div>
            </section>

            {/* Delivery Information */}
            {inquiry.deliveryType === 'delivery' && (inquiry.deliveryAddress || inquiry.city || inquiry.postalCode) && (
              <section className="border-b border-gray-200 pb-5">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Delivery Information</h2>
                <div className="space-y-3">
                  <div>
                    <span className="text-sm text-gray-600">Delivery Address</span>
                    <p className="text-gray-900 mt-1">{inquiry.deliveryAddress || 'N/A'}</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {inquiry.city && (
                      <div>
                        <span className="text-sm text-gray-600">City:</span>
                        <p className="text-gray-900 mt-1">{inquiry.city}</p>
                      </div>
                    )}
                    {inquiry.postalCode && (
                      <div>
                        <span className="text-sm text-gray-600">Postal Code:</span>
                        <p className="text-gray-900 mt-1">{inquiry.postalCode}</p>
                      </div>
                    )}
                    {inquiry.country && (
                      <div>
                        <span className="text-sm text-gray-600">Country:</span>
                        <p className="text-gray-900 mt-1">{inquiry.country}</p>
                      </div>
                    )}
                  </div>
                  {inquiry.deliveryInstructions && (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <span className="text-sm text-gray-600">Delivery Instructions</span>
                      <p className="text-gray-900 mt-1">{inquiry.deliveryInstructions}</p>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Pickup Information */}
            {inquiry.deliveryType === 'takeaway' && (
              <section className="border-b border-gray-200 pb-5">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Pickup Information</h2>
                <p className="text-gray-700 text-sm mb-3">
                  The buyer will pick up the pet directly from you. Please coordinate the pickup time and location.
                </p>
                {inquiry.deliveryInstructions && (
                  <div>
                    <span className="text-sm text-gray-600">Pickup Instructions</span>
                    <p className="text-gray-900 mt-1">{inquiry.deliveryInstructions}</p>
                  </div>
                )}
              </section>
            )}

            {/* Additional Message */}
            {inquiry.message && (
              <section className="border-b border-gray-200 pb-5">
                <h2 className="text-lg font-semibold text-gray-900 mb-3">Additional Message</h2>
                <p className="text-gray-900">{inquiry.message}</p>
              </section>
            )}

            {/* Inquiry Meta */}
            <section>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Inquiry Date:</span>
                  <p className="text-gray-900 mt-1">
                    {new Date(inquiry.createdAt).toLocaleString()}
                  </p>
                </div>
                <div>
                  <span className="text-gray-600">Last Updated:</span>
                  <p className="text-gray-900 mt-1">
                    {new Date(inquiry.updatedAt).toLocaleString()}
                  </p>
                </div>
              </div>
            </section>

            {/* Action Buttons */}
            {(inquiry.type === 'inquiry' || inquiry.type === 'booking' || (inquiry.orderType === 'product' && !inquiry.type)) && (
              <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-gray-200">
                {(status === 'pending' || status === 'confirmed' || status === 'contacted') && (
                  <>
                    {status === 'pending' && (
                      <>
                        {inquiry.type !== 'booking' && (
                          <button
                            onClick={() => handleStatusUpdate('contacted')}
                            disabled={updating}
                            className="px-3 py-1.5 bg-blue-600 text-white rounded-full text-xs font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
                          >
                            <MdSchedule className="text-sm" />
                            Contacted
                          </button>
                        )}
                        {inquiry.type === 'booking' && (
                          <button
                            onClick={() => handleStatusUpdate('confirmed')}
                            disabled={updating}
                            className="px-3 py-1.5 bg-blue-600 text-white rounded-full text-xs font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
                          >
                            <MdSchedule className="text-sm" />
                            Confirm
                          </button>
                        )}
                      </>
                    )}
                    <button
                      onClick={() => handleStatusUpdate('completed')}
                      disabled={updating}
                      className="px-3 py-1.5 bg-green-600 text-white rounded-full text-xs font-medium hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
                    >
                      <MdCheckCircle className="text-sm" />
                      Complete
                    </button>
                    <button
                      onClick={() => handleStatusUpdate('cancelled')}
                      disabled={updating}
                      className="px-3 py-1.5 bg-red-600 text-white rounded-full text-xs font-medium hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
                    >
                      <MdCancel className="text-sm" />
                      Cancel
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm('Delete this inquiry? This action cannot be undone.')) {
                          onDelete(inquiry._id, e);
                          onBack();
                        }
                      }}
                      disabled={updating}
                      className="px-3 py-1.5 bg-gray-600 text-white rounded-full text-xs font-medium hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
                    >
                      <MdDelete className="text-sm" />
                      Delete
                    </button>
                  </>
                )}
                {(status === 'completed' || status === 'cancelled') && (
                  <div className="w-full flex items-center justify-between pt-4 border-t border-gray-200">
                    <p className="text-sm text-gray-600">
                      This inquiry has been {status === 'completed' ? 'completed' : 'cancelled'}.
                    </p>
                    <button
                      onClick={() => {
                        if (window.confirm('Delete this inquiry? This action cannot be undone.')) {
                          onDelete(inquiry._id);
                          onBack();
                        }
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium text-sm transition-colors"
                    >
                      <MdDelete className="text-lg" />
                      Delete Inquiry
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Info Messages */}
            {inquiry.type === 'order' && (
              <div className="pt-4 border-t border-gray-200">
                <div className="bg-blue-50 border border-blue-200 rounded-3xl p-4">
                  <p className="text-blue-800 text-sm">
                    This is a product order from cart checkout. Orders from cart checkout are managed separately from inquiries.
                  </p>
                </div>
              </div>
            )}
            {inquiry.type === 'booking' && (
              <div className="pt-4 border-t border-gray-200">
                <div className="bg-blue-50 border border-blue-200 rounded-3xl p-4">
                  <p className="text-blue-800 text-sm">
                    This is a service booking. Bookings are managed separately from inquiries.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InquiryDetailView;

