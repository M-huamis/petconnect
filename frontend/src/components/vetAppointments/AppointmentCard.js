import React from 'react';
import { MdLocalHospital, MdCheckCircle, MdCancel, MdDelete, MdAccessTime, MdPhone, MdPerson, MdCalendarToday } from 'react-icons/md';
import { getProgressStages, getStatusMessage, getStatusBadge } from '../../utils/vet/appointmentHelpers';
import { formatDateTime, formatCurrency } from '../../utils/vet/appointmentHelpers';

const AppointmentCard = ({ appointment, onStatusChange, onDelete, updating, deleting }) => {
  const status = appointment.status || 'pending';
  const { stages, currentStageIndex, currentStatus } = getProgressStages(status);
  const progressPercentage = (currentStageIndex / (stages.length - 1)) * 100;
  const isCompleted = currentStatus === 'completed';
  const isCancelled = currentStatus === 'cancelled';

  return (
    <div className="bg-white border border-yellow-100 rounded-3xl shadow-sm p-5 md:p-6 transition-transform hover:shadow-md hover:-translate-y-0.5">
      {/* Progress Meter */}
      {!isCancelled && (
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex-1">
              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                {getStatusMessage(status)}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                {isCompleted ? 'All done!' : `Stage ${currentStageIndex + 1} of ${stages.length} - ${stages[currentStageIndex]?.label}`}
              </p>
            </div>
            <div className="text-xs font-bold text-gray-700">
              {Math.round(progressPercentage)}%
            </div>
          </div>
          {/* Progress Bar */}
          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-500 ${isCompleted ? 'bg-green-500' : stages[currentStageIndex]?.color || 'bg-yellow-500'}`}
              style={{ width: `${progressPercentage}%` }}
            >
              {!isCompleted && (
                <div className="h-full w-4 bg-white/50 animate-pulse rounded-full float-right"></div>
              )}
            </div>
          </div>
          {/* Stage Indicators */}
          <div className="flex items-center justify-between mt-2">
            {stages.map((stage, index) => {
              const isActive = index <= currentStageIndex;
              const isCurrent = index === currentStageIndex;
              return (
                <div key={stage.key} className="flex flex-col items-center flex-1">
                  <div className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    isActive 
                      ? isCurrent && !isCompleted
                        ? `${stage.color} animate-pulse ring-2 ring-offset-2 ring-yellow-300`
                        : `${stage.color}`
                      : 'bg-gray-300'
                  }`}></div>
                  <span className={`text-xs mt-1 text-center ${
                    isActive ? 'font-semibold text-gray-700' : 'text-gray-400'
                  }`}>
                    {stage.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${getStatusBadge(status)}`}>
              <MdLocalHospital className="text-sm" />
              Vet Appointment
            </span>
            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${getStatusBadge(status)}`}>
              <span className={`h-2 w-2 rounded-full ${currentStatus === 'pending' ? 'bg-yellow-500' : currentStatus === 'contacted' ? 'bg-blue-500' : currentStatus === 'confirmed' ? 'bg-indigo-500' : currentStatus === 'completed' ? 'bg-green-500' : 'bg-gray-500'}`} />
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </span>
          </div>
          <p className="text-sm font-semibold text-gray-700 uppercase tracking-wide">VET APPOINTMENT</p>
          {appointment.petName && (
            <p className="text-sm text-gray-600 mt-1">
              Pet: <span className="font-medium text-gray-700 capitalize">{appointment.petName}</span>
            </p>
          )}
          {appointment.fee != null && (
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-gray-600">
              <span className="font-medium text-gray-700">Fee:</span>
              <span>{formatCurrency(appointment.fee)}</span>
            </div>
          )}
          <p className="text-sm text-gray-500 mt-1">
            Client: <span className="font-medium text-gray-700">{appointment.user?.name || 'Client'}</span>
          </p>
          {appointment.date && (
            <p className="text-sm text-gray-500 mt-1">
              Appointment Date: <span className="font-medium text-gray-700">{formatDateTime(appointment.date)}</span>
            </p>
          )}
          {appointment.notes && (
            <p className="text-sm text-gray-600 mt-3 whitespace-pre-line">{appointment.notes}</p>
          )}
        </div>
        <div className="flex flex-col items-start md:items-end gap-2 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <MdAccessTime className="text-yellow-600" />
            <span>Requested: {formatDateTime(appointment.createdAt)}</span>
          </div>
          {appointment.updatedAt && appointment.updatedAt !== appointment.createdAt && (
            <div className="flex items-center gap-2">
              <MdAccessTime className="text-blue-600" />
              <span>Updated: {formatDateTime(appointment.updatedAt)}</span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4 text-sm text-gray-600">
        {appointment.user?.email && (
          <div className="flex items-center gap-2">
            <MdPerson className="text-yellow-600" />
            <span>{appointment.user.email}</span>
          </div>
        )}
        {appointment.contactNumber && (
          <div className="flex items-center gap-2">
            <MdPhone className="text-indigo-600" />
            <span>{appointment.contactNumber}</span>
          </div>
        )}
        {appointment.petType && (
          <div className="flex items-center gap-2">
            <MdCalendarToday className="text-blue-600" />
            <span className="capitalize">Pet Type: {appointment.petType}</span>
          </div>
        )}
      </div>

      {/* Action Buttons - Compact Single Line */}
      <div className="mt-4 pt-4 border-t border-yellow-100">
        <div className="flex items-center gap-1.5 flex-nowrap overflow-x-auto pb-1 scrollbar-hide">
          {status !== 'confirmed' && status !== 'completed' && status !== 'cancelled' && (
            <button
              onClick={() => onStatusChange(appointment._id, 'confirmed')}
              disabled={updating}
              className="flex-shrink-0 inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              title="Confirm"
            >
              <MdCheckCircle className="text-xs" />
              <span>Confirm</span>
            </button>
          )}
          {status !== 'cancelled' && status !== 'completed' && (
            <button
              onClick={() => onStatusChange(appointment._id, 'cancelled')}
              disabled={updating}
              className="flex-shrink-0 inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              title="Reject"
            >
              <MdCancel className="text-xs" />
              <span>Reject</span>
            </button>
          )}
          {status !== 'completed' && status !== 'cancelled' && (
            <button
              onClick={() => onStatusChange(appointment._id, 'completed')}
              disabled={updating}
              className="flex-shrink-0 inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 hover:bg-blue-100 hover:border-blue-300 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              title="Mark Completed"
            >
              <MdCheckCircle className="text-xs" />
              <span>Completed</span>
            </button>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(appointment._id);
            }}
            disabled={deleting || updating}
            className="flex-shrink-0 inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-pink-700 bg-pink-50 border border-pink-200 hover:bg-pink-100 hover:border-pink-300 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            title="Delete"
          >
            <MdDelete className="text-xs" />
            <span>Delete</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AppointmentCard;

