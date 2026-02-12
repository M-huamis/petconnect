import React from 'react';
import { MdAccessTime } from 'react-icons/md';

const TimeSlotSelector = ({
  formData,
  errors,
  handleChange,
  showTimeSlots,
  setShowTimeSlots,
  availableTimeSlots,
  isProduct,
  isService
}) => {
  if (isProduct) return null;

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Preferred Time {!isProduct && '*'}
      </label>
      <div className="relative">
        <input
          type="text"
          name="preferredTime"
          value={formData.preferredTime}
          onChange={handleChange}
          onClick={() => setShowTimeSlots(!showTimeSlots)}
          onFocus={() => setShowTimeSlots(true)}
          readOnly
          className={`w-full p-2 pl-10 border rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 cursor-pointer ${
            errors.preferredTime ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="Select preferred time"
        />
        <MdAccessTime className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
        {errors.preferredTime && (
          <p className="text-red-500 text-xs mt-1">{errors.preferredTime}</p>
        )}
      </div>
      
      {showTimeSlots && (
        <div className="mt-2 border border-gray-300 rounded-lg bg-white shadow-lg max-h-48 overflow-y-auto z-10">
          {availableTimeSlots.length === 0 ? (
            <div className="p-3 text-sm text-gray-500 text-center">
              {isService ? 'No available time slots' : 'No time slots available'}
            </div>
          ) : (
            availableTimeSlots.map((slot, index) => (
              <button
                key={index}
                type="button"
                onClick={() => {
                  handleChange({ target: { name: 'preferredTime', value: slot } });
                  setShowTimeSlots(false);
                }}
                className={`w-full text-left px-4 py-2 hover:bg-yellow-50 border-b border-gray-100 last:border-b-0 ${
                  formData.preferredTime === slot ? 'bg-yellow-100 font-semibold' : ''
                }`}
              >
                {slot}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default TimeSlotSelector;


