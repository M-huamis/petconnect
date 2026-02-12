import React from 'react';
import { MdArrowForward, MdDelete, MdPerson, MdAccessTime, MdShoppingCart, MdStore, MdBuild, MdPets } from 'react-icons/md';
import { formatCurrency, getOrderTypeLabel, getOrderTypeIcon } from '../../../utils/inquiries/sellerInquiryHelpers';

const InquiryCard = ({ inquiry, onSelect, onDelete, deleting }) => {
  const status = inquiry.status || 'pending';
  const isActive = status === 'pending' || status === 'contacted';
  const isCompleted = status === 'completed';
  const isCancelled = status === 'cancelled';

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    contacted: 'bg-blue-100 text-blue-800 border-blue-200',
    completed: 'bg-green-100 text-green-800 border-green-200',
    cancelled: 'bg-red-100 text-red-800 border-red-200'
  };

  const orderTypeIcon = getOrderTypeIcon(inquiry.orderType);
  const orderTypeLabel = getOrderTypeLabel(inquiry.orderType);

  return (
    <div
      onClick={() => onSelect(inquiry)}
      className="bg-white rounded-lg border-2 border-gray-200 p-4 shadow-sm hover:shadow-md hover:border-yellow-400 transition-all cursor-pointer"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xl">{orderTypeIcon}</span>
            <h3 className="font-semibold text-gray-900 truncate">{orderTypeLabel}</h3>
          </div>
          
          {inquiry.buyer && (
            <div className="flex items-center gap-1.5 text-sm text-gray-600 mb-1">
              <MdPerson className="text-gray-400" />
              <span className="truncate">{inquiry.buyer.name || 'Unknown Buyer'}</span>
            </div>
          )}

          {inquiry.createdAt && (
            <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-2">
              <MdAccessTime className="text-gray-400" />
              <span>{new Date(inquiry.createdAt).toLocaleDateString()}</span>
            </div>
          )}

          {(inquiry.pet?.price || inquiry.price) && (
            <div className="text-sm font-semibold text-green-600 mb-2">
              {formatCurrency(inquiry.pet?.price || inquiry.price)}
            </div>
          )}

          <div className="flex items-center gap-2">
            <span className={`px-2 py-1 rounded-full text-xs font-medium border ${statusColors[status] || statusColors.pending}`}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(inquiry._id, e);
            }}
            disabled={deleting}
            className={`p-2 rounded-lg transition-colors ${
              deleting
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-red-50 text-red-600 hover:bg-red-100'
            }`}
            title="Delete Inquiry"
          >
            <MdDelete className="text-lg" />
          </button>
          <MdArrowForward className="text-gray-400" />
        </div>
      </div>
    </div>
  );
};

export default InquiryCard;

