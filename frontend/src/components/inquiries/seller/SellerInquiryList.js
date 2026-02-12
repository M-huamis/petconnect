import React from 'react';
import { MdPets, MdAccessTime, MdLocationOn, MdPhone, MdLocalShipping, MdShoppingCart, MdBuild, MdSearch } from 'react-icons/md';
import { formatCurrency } from '../../../utils/inquiries/sellerInquiryHelpers';
import InquiryCard from './InquiryCard';

const SellerInquiryList = ({ inquiries, onSelect, onDelete, deleting }) => {
  if (inquiries.length === 0) {
    return (
      <div className="bg-white rounded-3xl shadow-md p-12 text-center border border-yellow-200">
        <MdPets className="text-6xl text-gray-300 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-700 mb-2">No Orders Yet</h3>
        <p className="text-gray-500">You'll see all buyer orders and inquiries here when they request your items, services, pets, or adoption.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {inquiries.map((inquiry) => (
        <div
          key={inquiry._id}
          onClick={() => onSelect(inquiry)}
          className="bg-white rounded-3xl shadow-md hover:shadow-lg transition-shadow p-6 border border-yellow-200 cursor-pointer"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <div className="h-12 w-12 rounded-full bg-yellow-100 flex items-center justify-center">
                  <MdPets className="text-2xl text-yellow-700" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {inquiry.buyer?.name || 'Buyer'}
                  </h3>
                  <p className="text-sm text-gray-500">{inquiry.buyer?.email || ''}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                <div className="flex items-center gap-2 text-gray-600 flex-wrap">
                  {inquiry.orderType === 'product' ? (
                    <MdShoppingCart className="text-purple-600 text-xl" />
                  ) : inquiry.orderType === 'service' ? (
                    <MdBuild className="text-indigo-600 text-xl" />
                  ) : inquiry.orderType === 'lostfound' ? (
                    <MdSearch className="text-pink-600 text-xl" />
                  ) : (
                    <MdPets className="text-yellow-600 text-xl" />
                  )}
                  <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
                    inquiry.orderType === 'adoption'
                      ? 'bg-blue-100 text-blue-800'
                      : inquiry.orderType === 'product'
                      ? 'bg-purple-100 text-purple-800'
                      : inquiry.orderType === 'service'
                      ? 'bg-indigo-100 text-indigo-800'
                      : inquiry.orderType === 'lostfound'
                      ? 'bg-pink-100 text-pink-800'
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {inquiry.orderType === 'adoption' ? 'Pet Adoption'
                      : inquiry.orderType === 'product' ? 'Product Order'
                      : inquiry.orderType === 'service' ? 'Service Booking'
                      : inquiry.orderType === 'lostfound' ? 'Lost & Found'
                      : 'Pet Purchase'}
                  </span>
                  {inquiry.type && (
                    <span className={`ml-2 px-2 py-0.5 rounded text-xs font-semibold ${
                      inquiry.type === 'order'
                        ? 'bg-yellow-100 text-yellow-800'
                        : inquiry.type === 'booking'
                        ? 'bg-teal-100 text-teal-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {inquiry.type === 'order' ? 'Order'
                        : inquiry.type === 'booking' ? 'Booking'
                        : 'Inquiry'}
                    </span>
                  )}
                  {inquiry.deliveryType && (
                    <span className={`ml-2 px-2 py-0.5 rounded text-xs font-semibold ${
                      inquiry.deliveryType === 'takeaway'
                        ? 'bg-purple-100 text-purple-800'
                        : 'bg-orange-100 text-orange-800'
                    }`}>
                      {inquiry.deliveryType === 'takeaway' ? 'Pickup' : 'Delivery'}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-gray-600 flex-wrap">
                  <MdAccessTime className="text-yellow-600" />
                  <span className="font-medium">Preferred Time:</span>
                  <span>{inquiry.preferredTime || 'N/A'}</span>
                </div>
                {inquiry.contactNumber && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <MdPhone className="text-yellow-600" />
                    <span>{inquiry.contactNumber}</span>
                  </div>
                )}
                {inquiry.deliveryType === 'delivery' && inquiry.deliveryAddress && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <MdLocationOn className="text-yellow-600" />
                    <span className="truncate">{inquiry.deliveryAddress}</span>
                  </div>
                )}
                {inquiry.deliveryType === 'takeaway' && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <MdLocalShipping className="text-purple-600" />
                    <span className="text-purple-700 font-medium">Pickup</span>
                  </div>
                )}
                {(inquiry.pet?.price || inquiry.price) && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <span className="text-sm font-semibold text-gray-800">Price:</span>
                    <span className="text-sm text-gray-700">
                      {formatCurrency(inquiry.pet?.price || inquiry.price)}
                    </span>
                    {inquiry.quantity > 1 && (inquiry.pet?.price || inquiry.price) && (
                      <span className="text-xs text-gray-500">
                        (Qty: {inquiry.quantity} • Total {formatCurrency((inquiry.pet?.price || inquiry.price) * inquiry.quantity)})
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col items-end gap-2 ml-4 flex-shrink-0">
              <div className="flex items-center gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  inquiry.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                  inquiry.status === 'contacted' ? 'bg-blue-100 text-blue-800' :
                  inquiry.status === 'completed' ? 'bg-green-100 text-green-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {(inquiry.status || 'pending').charAt(0).toUpperCase() + (inquiry.status || 'pending').slice(1)}
                </span>
                {(inquiry.status !== 'pending' || inquiry.type === 'inquiry') && (
                  <button
                    onClick={(e) => onDelete(inquiry._id, e)}
                    className="p-1.5 text-red-600 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
                    title="Delete inquiry"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </button>
                )}
              </div>
              {(inquiry.pet?.price || inquiry.price) && (
                <div className="text-sm text-gray-600 text-right">
                  <span className="font-medium text-gray-700">Price:</span>{' '}
                  <span>{formatCurrency(inquiry.pet?.price || inquiry.price)}</span>
                  {inquiry.quantity > 1 && (
                    <span className="text-xs text-gray-500">
                      {' '}
                      (Qty: {inquiry.quantity}{inquiry.pet?.price || inquiry.price ? ` • Total ${formatCurrency((inquiry.pet?.price || inquiry.price) * inquiry.quantity)}` : ''})
                    </span>
                  )}
                </div>
              )}
              <span className="text-xs text-gray-500">
                {new Date(inquiry.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default SellerInquiryList;

