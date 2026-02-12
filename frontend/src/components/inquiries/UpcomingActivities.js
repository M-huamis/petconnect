import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MdAccessTime, MdCheckCircle, MdCancel } from 'react-icons/md';
import Section from './Section';
import ProgressMeter from './ProgressMeter';
import { statusBadge } from '../../utils/inquiries/inquiryHelpers';
import { inquiryPalette, upcomingFilters, orderTypeLabelMap } from '../../utils/inquiries/inquiryConstants';
import { formatCurrency, formatDateTime, getProgressStages, getStatusMessage } from '../../utils/inquiries/inquiryHelpers';

const UpcomingActivities = ({
  upcomingFilter,
  setUpcomingFilter,
  pendingCounts,
  pendingAppointments,
  completedAppointmentsForRating,
  unratedAppointmentsCount,
  pendingServices,
  cancellableOrders,
  pendingProductRequests,
  pendingPetRequests,
  pendingOtherInquiries,
  onModeChange,
  onCancelAppointment,
  onCancelInquiry,
  onCancelOrder,
  isCancelling,
  upcomingLoading,
  upcomingError
}) => {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-4">
        <div></div>
        <button
          onClick={() => onModeChange('inquiries')}
          className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white text-sm font-semibold rounded-lg shadow-sm transition-colors"
        >
          Back to All
        </button>
      </div>

      {/* Header */}
      <div className="rounded-2xl border border-yellow-200 bg-gradient-to-r from-yellow-50 to-white p-6 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="text-xs font-semibold text-yellow-600 uppercase tracking-wide">Buyer Overview</div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-yellow-900 mt-1">Pending Activities</h2>
            <p className="text-sm text-yellow-800/80 mt-3 max-w-2xl">
              Track your pending appointments, service bookings, product deliveries, and pet inquiries. Cancel anything you no longer need right here.
            </p>
          </div>
          <div className="hidden md:flex items-center gap-2 text-yellow-700">
            <MdAccessTime className="text-3xl" />
            <span className="text-sm font-semibold">Live updates</span>
          </div>
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap gap-2 mt-4">
          {upcomingFilters.map(filter => {
            const isActive = upcomingFilter === filter.key;
            const count = pendingCounts[filter.key] ?? 0;
            return (
              <button
                key={filter.key}
                onClick={() => setUpcomingFilter(filter.key)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-colors border ${
                  isActive
                    ? 'bg-yellow-600 text-white border-yellow-600 shadow-sm'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-yellow-300 hover:text-yellow-700'
                }`}
              >
                <span>{filter.label}</span>
                <span className={`text-xs font-bold ${isActive ? 'text-yellow-100' : 'text-gray-400'}`}>{count}</span>
              </button>
            );
          })}
        </div>

        {upcomingFilter === 'all' && pendingCounts.all === 0 && (
          <div className="mt-4 px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm text-gray-600">
            You have no pending activities. All your requests have been processed or completed.
          </div>
        )}
      </div>

      {/* Error */}
      {upcomingError && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {upcomingError}
        </div>
      )}

      {/* Loading */}
      {upcomingLoading ? (
        <div className="bg-white border border-yellow-100 rounded-2xl shadow-sm p-12 text-center">
          <div className="flex items-center justify-center gap-2 text-yellow-700">
            <span className="h-2.5 w-2.5 rounded-full bg-yellow-400 animate-pulse" />
            <span className="text-sm font-medium">Loading pending activities...</span>
          </div>
        </div>
      ) : (
        <>
          {/* Appointments Section */}
          {(upcomingFilter === 'appointments' || (upcomingFilter === 'all' && (pendingCounts.appointments > 0 || unratedAppointmentsCount > 0))) && (
            <Section
              title={
                <div className="flex items-center gap-2">
                  <span>Pending Appointments</span>
                  {unratedAppointmentsCount > 0 && (
                    <span className="bg-yellow-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                      {unratedAppointmentsCount}
                    </span>
                  )}
                </div>
              }
              icon="📅"
              description={unratedAppointmentsCount > 0 
                ? `You have ${unratedAppointmentsCount} completed appointment${unratedAppointmentsCount > 1 ? 's' : ''} waiting for your rating.`
                : "Vet visits and consultations that are pending confirmation."}
              items={[...pendingAppointments, ...completedAppointmentsForRating]}
              emptyState="No upcoming appointments. Schedule one through our vets directory."
              renderItem={(appointment) => {
                const needsRating = completedAppointmentsForRating.some(a => a._id === appointment._id);
                const statusStyle = statusBadge(appointment.status, {
                  pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
                  active: 'bg-blue-100 text-blue-800 border-blue-200',
                  confirmed: 'bg-blue-100 text-blue-800 border-blue-200',
                  completed: 'bg-green-100 text-green-800 border-green-200',
                  cancelled: 'bg-red-100 text-red-700 border-red-200',
                  default: 'bg-gray-100 text-gray-600 border-gray-200'
                });

                const { stages, currentStageIndex, currentStatus } = getProgressStages(appointment.status);
                const isCompleted = currentStatus === 'completed';
                const isCancelled = currentStatus === 'cancelled';

                return (
                  <div key={appointment._id} className="border border-yellow-100 rounded-3xl p-4 md:p-5 flex flex-col gap-4">
                    <ProgressMeter status={appointment.status} isCancelled={isCancelled} />
                    
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div className="h-10 w-10 rounded-full bg-yellow-100 flex items-center justify-center text-lg">🐾</div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-semibold text-gray-800">
                              {appointment.petName || 'Pet appointment'}
                            </span>
                            <span className={`text-xs font-semibold px-2 py-1 rounded-full border ${statusStyle}`}>
                              {appointment.status || 'pending'}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 mt-1 flex items-center gap-2">
                            <MdAccessTime className="text-yellow-600" />
                            {formatDateTime(appointment.date)}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            With: <span className="font-medium text-gray-700">{appointment.vet?.fullName || appointment.vet?.name || 'Assigned vet'}</span>
                          </p>
                          {needsRating && (
                            <p className="text-xs text-yellow-700 font-semibold mt-2 flex items-center gap-1">
                              ⭐ Rate this appointment
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {needsRating && (
                          <button
                            onClick={() => navigate('/my-appointments')}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-semibold transition-colors bg-yellow-500 text-white border-yellow-500 hover:bg-yellow-600"
                          >
                            ⭐ Rate Now
                          </button>
                        )}
                        {appointment.status?.toLowerCase() !== 'cancelled' && !isCompleted && (
                          <button
                            onClick={() => onCancelAppointment(appointment._id)}
                            disabled={isCancelling('appointment', appointment._id)}
                            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-semibold transition-colors ${
                              isCancelling('appointment', appointment._id)
                                ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                                : 'bg-white text-red-600 border-red-200 hover:bg-red-50'
                            }`}
                          >
                            <MdCancel className="text-base" />
                            {isCancelling('appointment', appointment._id) ? 'Cancelling…' : 'Cancel'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              }}
            />
          )}

          {/* Services Section */}
          {(upcomingFilter === 'services' || (upcomingFilter === 'all' && pendingCounts.services > 0)) && (
            <Section
              title="Pending Service Bookings"
              icon="🛎️"
              description="Pet grooming, boarding, and other service requests awaiting confirmation."
              items={pendingServices}
              emptyState="No active service bookings. Explore services to schedule one."
              renderItem={(inquiry) => {
                const statusStyle = statusBadge(inquiry.status, inquiryPalette);
                const { stages, currentStageIndex, currentStatus } = getProgressStages(inquiry.status);
                const isCancelled = currentStatus === 'cancelled';

                return (
                  <div key={inquiry._id} className="border border-yellow-100 rounded-3xl p-4 md:p-5 flex flex-col gap-3">
                    <ProgressMeter status={inquiry.status} isCancelled={isCancelled} />
                    
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-lg">🧼</div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-semibold text-gray-800 capitalize">
                              {inquiry.pet?.name || inquiry.service?.name || 'Service booking'}
                            </span>
                            <span className={`text-xs font-semibold px-2 py-1 rounded-full border ${statusStyle}`}>
                              {inquiry.status}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 mt-1 flex items-center gap-2">
                            <MdAccessTime className="text-yellow-600" />
                            {formatDateTime(inquiry.preferredTime || inquiry.createdAt)}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => onCancelInquiry(inquiry._id)}
                        disabled={isCancelling('inquiry', inquiry._id)}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-semibold transition-colors ${
                          isCancelling('inquiry', inquiry._id)
                            ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                            : 'bg-white text-red-600 border-red-200 hover:bg-red-50'
                        }`}
                      >
                        <MdCancel className="text-base" />
                        {isCancelling('inquiry', inquiry._id) ? 'Cancelling…' : 'Cancel'}
                      </button>
                    </div>
                    {inquiry.message && (
                      <p className="text-xs text-gray-500 bg-gray-50 border border-gray-100 rounded-lg p-3">
                        {inquiry.message}
                      </p>
                    )}
                  </div>
                );
              }}
            />
          )}

          {/* Orders Section */}
          {(upcomingFilter === 'orders' || (upcomingFilter === 'all' && pendingCounts.orders > 0)) && (
            <Section
              title="Product Orders"
              icon="📦"
              description="Orders you've placed that are being prepared or shipped."
              items={cancellableOrders}
              emptyState="No active orders. Visit the store to find supplies your pets will love."
              renderItem={(order) => {
                const statusStyle = statusBadge(order.status, {
                  pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
                  active: 'bg-blue-100 text-blue-800 border-blue-200',
                  paid: 'bg-blue-100 text-blue-800 border-blue-200',
                  shipped: 'bg-indigo-100 text-indigo-800 border-indigo-200',
                  delivered: 'bg-green-100 text-green-800 border-green-200',
                  cancelled: 'bg-red-100 text-red-700 border-red-200',
                  default: 'bg-gray-100 text-gray-600 border-gray-200'
                });

                const { stages, currentStageIndex, currentStatus } = getProgressStages(order.status);
                const isCancelled = currentStatus === 'cancelled';

                return (
                  <div key={order._id} className="border border-yellow-100 rounded-3xl p-4 md:p-5 space-y-3">
                    <ProgressMeter status={order.status} isCancelled={isCancelled} />
                    
                    <div className="flex justify-between gap-3 flex-wrap">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-gray-800">Order #{order._id.slice(-6)}</span>
                          <span className={`text-xs font-semibold px-2 py-1 rounded-full border ${statusStyle}`}>
                            {order.status}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1 flex items-center gap-2">
                          <MdAccessTime className="text-yellow-600" />
                          Placed {formatDateTime(order.createdAt)}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-xs uppercase text-gray-400">Total</div>
                        <div className="text-base font-semibold text-gray-800">{formatCurrency(order.total)}</div>
                      </div>
                    </div>
                    
                    <ul className="space-y-2">
                      {(order.items || []).map((item, idx) => (
                        <li key={idx} className="flex items-center justify-between text-xs text-gray-600 bg-gray-50 px-3 py-2 rounded-lg border border-gray-100">
                          <span className="font-medium text-gray-700">
                            {item.quantity}× {item.product?.name || 'Product'}
                          </span>
                          <span>{formatCurrency((item.price || 0) * (item.quantity || 1))}</span>
                        </li>
                      ))}
                    </ul>
                    
                    <div className="flex justify-end">
                      <button
                        onClick={() => onCancelOrder(order._id)}
                        disabled={isCancelling('order', order._id)}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-semibold transition-colors ${
                          isCancelling('order', order._id)
                            ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                            : 'bg-white text-red-600 border-red-200 hover:bg-red-50'
                        }`}
                      >
                        <MdCancel className="text-base" />
                        {isCancelling('order', order._id) ? 'Cancelling…' : 'Cancel'}
                      </button>
                    </div>
                  </div>
                );
              }}
            />
          )}

          {/* Product Requests Section */}
          {(upcomingFilter === 'product' || (upcomingFilter === 'all' && pendingCounts.product > 0)) && (
            <Section
              title="Pending Product Inquiries"
              icon="🛒"
              description="Product requests that still need seller confirmation."
              items={pendingProductRequests}
              emptyState="No active product inquiries. Start a conversation from any product you like."
              renderItem={(inquiry) => {
                const statusStyle = statusBadge(inquiry.status, inquiryPalette);
                const unitPrice = inquiry.pet?.price ?? inquiry.price ?? 0;
                const quantity = inquiry.quantity || 1;
                const total = unitPrice * quantity;
                const { stages, currentStageIndex, currentStatus } = getProgressStages(inquiry.status);
                const isCancelled = currentStatus === 'cancelled';

                return (
                  <div key={inquiry._id} className="border border-yellow-100 rounded-3xl p-4 md:p-5 space-y-3">
                    <ProgressMeter status={inquiry.status} isCancelled={isCancelled} />
                    
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-gray-800">
                            {inquiry.pet?.name || 'Product inquiry'}
                          </span>
                          <span className={`text-xs font-semibold px-2 py-1 rounded-full border ${statusStyle}`}>
                            {inquiry.status}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">Requested: {formatDateTime(inquiry.createdAt)}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          Seller: <span className="font-medium text-gray-700">{inquiry.seller?.name || 'Seller'}</span>
                        </p>
                      </div>
                      <div className="text-right space-y-1">
                        <div className="text-xs uppercase text-gray-400">Quantity</div>
                        <div className="text-base font-semibold text-gray-800">{quantity}</div>
                        <div className="text-xs uppercase text-gray-400">Estimated</div>
                        <div className="text-base font-semibold text-gray-800">{formatCurrency(total)}</div>
                      </div>
                    </div>
                    {inquiry.message && (
                      <p className="text-xs text-gray-500 bg-gray-50 border border-gray-100 rounded-lg p-3">
                        {inquiry.message}
                      </p>
                    )}
                    <div className="flex justify-end">
                      <button
                        onClick={() => onCancelInquiry(inquiry._id)}
                        disabled={isCancelling('inquiry', inquiry._id)}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-semibold transition-colors ${
                          isCancelling('inquiry', inquiry._id)
                            ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                            : 'bg-white text-red-600 border-red-200 hover:bg-red-50'
                        }`}
                      >
                        <MdCancel className="text-base" />
                        {isCancelling('inquiry', inquiry._id) ? 'Cancelling…' : 'Cancel'}
                      </button>
                    </div>
                  </div>
                );
              }}
            />
          )}

          {/* Pet Requests Section */}
          {(upcomingFilter === 'pet' || (upcomingFilter === 'all' && pendingCounts.pet > 0)) && (
            <Section
              title="Pending Pet & Adoption Requests"
              icon="🐶"
              description="Adoption, lost & found, and pet purchase requests waiting on sellers."
              items={pendingPetRequests}
              emptyState="No active pet requests. Start from a pet listing to make a new inquiry."
              renderItem={(inquiry) => {
                const statusStyle = statusBadge(inquiry.status, inquiryPalette);
                const orderTypeLabel = (() => {
                  const type = inquiry.orderType || 'pet';
                  if (type === 'adoption') return 'Adoption';
                  if (type === 'lostfound') return 'Lost & Found';
                  return 'Pet Purchase';
                })();
                const { stages, currentStageIndex, currentStatus } = getProgressStages(inquiry.status);
                const isCancelled = currentStatus === 'cancelled';

                return (
                  <div key={inquiry._id} className="border border-yellow-100 rounded-3xl p-4 md:p-5 space-y-3">
                    <ProgressMeter status={inquiry.status} isCancelled={isCancelled} />
                    
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-gray-800 capitalize">
                            {inquiry.pet?.name || 'Pet request'}
                          </span>
                          <span className="text-xs font-semibold text-gray-500 bg-gray-100 border border-gray-200 px-2 py-1 rounded-full">
                            {orderTypeLabel}
                          </span>
                          <span className={`text-xs font-semibold px-2 py-1 rounded-full border ${statusStyle}`}>
                            {inquiry.status}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">Requested: {formatDateTime(inquiry.createdAt)}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          Seller: <span className="font-medium text-gray-700">{inquiry.seller?.name || 'Seller'}</span>
                        </p>
                      </div>
                      <div className="text-right space-y-1">
                        {inquiry.preferredTime && (
                          <>
                            <div className="text-xs uppercase text-gray-400">Preferred Time</div>
                            <div className="text-xs font-semibold text-gray-700">{inquiry.preferredTime}</div>
                          </>
                        )}
                        {inquiry.pet?.price && (
                          <>
                            <div className="text-xs uppercase text-gray-400">Price</div>
                            <div className="text-base font-semibold text-gray-800">{formatCurrency(inquiry.pet.price)}</div>
                          </>
                        )}
                      </div>
                    </div>
                    {inquiry.message && (
                      <p className="text-xs text-gray-500 bg-gray-50 border border-gray-100 rounded-lg p-3">
                        {inquiry.message}
                      </p>
                    )}
                    <div className="flex justify-end">
                      <button
                        onClick={() => onCancelInquiry(inquiry._id)}
                        disabled={isCancelling('inquiry', inquiry._id)}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-semibold transition-colors ${
                          isCancelling('inquiry', inquiry._id)
                            ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                            : 'bg-white text-red-600 border-red-200 hover:bg-red-50'
                        }`}
                      >
                        <MdCancel className="text-base" />
                        {isCancelling('inquiry', inquiry._id) ? 'Cancelling…' : 'Cancel'}
                      </button>
                    </div>
                  </div>
                );
              }}
            />
          )}

          {/* Other Inquiries Section */}
          {(upcomingFilter === 'other' || (upcomingFilter === 'all' && pendingCounts.other > 0)) && (
            <Section
              title="Other Pending Inquiries"
              icon="📋"
              description="Inquiries that are pending or awaiting contact."
              items={pendingOtherInquiries}
              emptyState="No other active inquiries."
              renderItem={(inquiry) => {
                const statusStyle = statusBadge(inquiry.status, inquiryPalette);
                const orderTypeLabel = orderTypeLabelMap[inquiry.orderType] || (inquiry.orderType || 'Inquiry').charAt(0).toUpperCase() + (inquiry.orderType || 'inquiry').slice(1);
                const { stages, currentStageIndex, currentStatus } = getProgressStages(inquiry.status);
                const isCancelled = currentStatus === 'cancelled';

                return (
                  <div key={inquiry._id} className="border border-yellow-100 rounded-3xl p-4 md:p-5 space-y-3">
                    <ProgressMeter status={inquiry.status} isCancelled={isCancelled} />
                    
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-gray-800 capitalize">
                            {inquiry.pet?.name || inquiry.service?.name || 'Inquiry'}
                          </span>
                          <span className="text-xs font-semibold text-gray-500 bg-gray-100 border border-gray-200 px-2 py-1 rounded-full">
                            {orderTypeLabel}
                          </span>
                          <span className={`text-xs font-semibold px-2 py-1 rounded-full border ${statusStyle}`}>
                            {inquiry.status}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">Requested: {formatDateTime(inquiry.createdAt)}</p>
                        {inquiry.seller?.name && (
                          <p className="text-xs text-gray-500 mt-1">
                            Seller: <span className="font-medium text-gray-700">{inquiry.seller.name}</span>
                          </p>
                        )}
                      </div>
                      {inquiry.pet?.price && (
                        <div className="text-right space-y-1">
                          <div className="text-xs uppercase text-gray-400">Price</div>
                          <div className="text-base font-semibold text-gray-800">{formatCurrency(inquiry.pet.price)}</div>
                        </div>
                      )}
                    </div>
                    {inquiry.message && (
                      <p className="text-xs text-gray-500 bg-gray-50 border border-gray-100 rounded-lg p-3">
                        {inquiry.message}
                      </p>
                    )}
                    <div className="flex justify-end">
                      <button
                        onClick={() => onCancelInquiry(inquiry._id)}
                        disabled={isCancelling('inquiry', inquiry._id)}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-semibold transition-colors ${
                          isCancelling('inquiry', inquiry._id)
                            ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                            : 'bg-white text-red-600 border-red-200 hover:bg-red-50'
                        }`}
                      >
                        <MdCancel className="text-base" />
                        {isCancelling('inquiry', inquiry._id) ? 'Cancelling…' : 'Cancel'}
                      </button>
                    </div>
                  </div>
                );
              }}
            />
          )}

          {pendingCounts.all > 0 && (
            <div className="rounded-2xl border border-green-200 bg-green-50 p-5 flex items-start gap-3">
              <MdCheckCircle className="text-2xl text-green-500 mt-0.5" />
              <div className="text-sm text-green-900">
                Need to review past activity? Use the toggle above to return to your inquiries and explore every request.
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default UpcomingActivities;

