import React from 'react';
import { MdAccessTime, MdPhone, MdLocationOn, MdDelete, MdCancel } from 'react-icons/md';
import ProgressMeter from './ProgressMeter';
import StatusBadge from './StatusBadge';
import OrderTypeBadge from './OrderTypeBadge';
import { formatCurrency, formatDateTime, getProgressStages } from '../../utils/inquiries/inquiryHelpers';
import { orderTypeLabelMap as orderTypeMap } from '../../utils/inquiries/inquiryConstants';

const InquiryCard = ({ inquiry, onDelete, isDeleting, isCancelling }) => {
  const orderType = inquiry.orderType || 'pet';
  const status = inquiry.status || 'pending';
  const sellerName = inquiry.seller?.name || 'Seller';
  const vetName = inquiry.vet?.fullName || inquiry.vet?.user?.name || inquiry.vet?.name || 'Veterinarian';
  const unitPrice = inquiry.pet?.price ?? inquiry.price ?? inquiry.fee ?? null;
  const quantity = orderType === 'product' ? (inquiry.quantity || 1) : 1;
  const totalPrice = unitPrice != null ? unitPrice * quantity : null;
  const orderTypeLabel = orderTypeMap[orderType] || 'Pet Purchase';
  const itemName = inquiry.pet?.name || inquiry.petName;

  const { stages, currentStageIndex, currentStatus } = getProgressStages(status);
  const isCompleted = currentStatus === 'completed';
  const isCancelled = currentStatus === 'cancelled';

  return (
    <div className="bg-white border border-yellow-100 rounded-3xl shadow-sm p-5 md:p-6 transition-transform hover:shadow-md hover:-translate-y-0.5">
      <ProgressMeter status={status} isCancelled={isCancelled} />
      
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <OrderTypeBadge orderType={orderType} />
            <StatusBadge status={status} />
          </div>
          <p className="text-sm font-semibold text-gray-700 uppercase tracking-wide" style={{ fontFamily: "'Baloo 2', cursive" }}>{orderTypeLabel}</p>
          {itemName && (
            <p className="text-sm text-gray-600 mt-1">
              {inquiry.isAppointment ? 'Pet:' : 'Item:'} <span className="font-medium text-gray-700 capitalize">{itemName}</span>
            </p>
          )}
          {unitPrice != null && (
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-gray-600">
              <span className="font-medium text-gray-700">{inquiry.isAppointment ? 'Fee:' : 'Price:'}</span>
              <span>{formatCurrency(unitPrice)}</span>
              {quantity > 1 && !inquiry.isAppointment && (
                <span className="text-xs text-gray-500">Qty: {quantity}</span>
              )}
              {quantity > 1 && totalPrice != null && !inquiry.isAppointment && (
                <span className="text-xs text-gray-500">Total {formatCurrency(totalPrice)}</span>
              )}
            </div>
          )}
          <p className="text-sm text-gray-500 mt-1">
            {inquiry.isAppointment ? 'Vet:' : 'Seller:'} <span className="font-medium text-gray-700">{inquiry.isAppointment ? vetName : sellerName}</span>
          </p>
          {inquiry.isAppointment && inquiry.date && (
            <p className="text-sm text-gray-500 mt-1">
              Appointment Date: <span className="font-medium text-gray-700">{formatDateTime(inquiry.date)}</span>
            </p>
          )}
          {(inquiry.message || inquiry.notes) && (
            <p className="text-sm text-gray-600 mt-3 whitespace-pre-line">{inquiry.message || inquiry.notes}</p>
          )}
        </div>
        <div className="flex flex-col items-start md:items-end gap-2 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <MdAccessTime className="text-yellow-600" />
            <span>Requested: {formatDateTime(inquiry.createdAt)}</span>
          </div>
          {inquiry.updatedAt && inquiry.updatedAt !== inquiry.createdAt && (
            <div className="flex items-center gap-2">
              <MdAccessTime className="text-blue-600" />
              <span>Updated: {formatDateTime(inquiry.updatedAt)}</span>
            </div>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              onDelete?.(inquiry._id, inquiry.isAppointment, inquiry.status);
            }}
            disabled={isDeleting || (inquiry.isAppointment && isCancelling?.(inquiry._id))}
            className={`mt-2 inline-flex items-center justify-center h-8 w-8 rounded-full border transition-colors ${
              isDeleting || (inquiry.isAppointment && isCancelling?.(inquiry._id))
                ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                : 'bg-white text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300'
            }`}
            title={inquiry.isAppointment ? "Cancel appointment" : "Delete inquiry"}
            aria-label={inquiry.isAppointment ? "Cancel appointment" : "Delete inquiry"}
            type="button"
          >
            {inquiry.isAppointment ? <MdCancel className="text-sm" /> : <MdDelete className="text-sm" />}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4 text-sm text-gray-600">
        {(inquiry.contactNumber || inquiry.contact) && (
          <div className="flex items-center gap-2">
            <MdPhone className="text-yellow-600" />
            <span>{inquiry.contactNumber || inquiry.contact}</span>
          </div>
        )}
        {inquiry.preferredTime && (
          <div className="flex items-center gap-2">
            <MdAccessTime className="text-indigo-600" />
            <span>{inquiry.preferredTime}</span>
          </div>
        )}
        {inquiry.deliveryType && (
          <div>
            <span className="font-medium text-gray-700">Delivery:</span>{' '}
            <span className="capitalize">{inquiry.deliveryType}</span>
          </div>
        )}
        {inquiry.deliveryAddress && (
          <div className="flex items-start gap-2">
            <MdLocationOn className="text-red-500 mt-0.5 flex-shrink-0" />
            <span>{inquiry.deliveryAddress}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default InquiryCard;

