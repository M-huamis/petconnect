import React from 'react';
import { formatSlotDate } from '../../utils/services/serviceHelpers';

const ServiceSlotManager = ({ 
  availableSlots, 
  slotInput, 
  setSlotInput, 
  slotInputRef,
  onAddSlot, 
  onRemoveSlot 
}) => {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Available Slots (Optional)
      </label>
      <div className="flex gap-2 mb-2">
        <input
          ref={slotInputRef}
          type="datetime-local"
          className="w-full p-2 border rounded cursor-pointer"
          value={slotInput}
          onChange={(e) => setSlotInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              e.stopPropagation();
              const value = e.target.value?.trim();
              if (value) {
                onAddSlot(e);
              }
            }
          }}
          placeholder="Select date and time"
          min={new Date().toISOString().slice(0, 16)}
        />
        <button 
          type="button" 
          className="px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700 active:bg-yellow-800 whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer z-10 relative" 
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            e.nativeEvent?.stopImmediatePropagation();
            onAddSlot(e);
          }}
          disabled={!slotInput || !slotInput.trim()}
        >
          Add Slot
        </button>
      </div>
      {(Array.isArray(availableSlots) && availableSlots.length > 0) && (
        <div className="mt-2">
          <p className="text-sm font-semibold text-yellow-900 mb-2">
            Added slots ({availableSlots.length}):
          </p>
          <ul className="space-y-2">
            {availableSlots.map((slot, idx) => (
              <li 
                key={`slot-${idx}-${String(slot).slice(0, 10)}`} 
                className="flex items-center justify-between bg-yellow-50 p-2 rounded border border-yellow-200"
              >
                <span className="text-sm text-yellow-900">{formatSlotDate(slot)}</span>
                <button 
                  type="button" 
                  className="bg-red-500 text-white px-3 py-1 rounded text-xs hover:bg-red-600" 
                  onClick={() => onRemoveSlot(idx)}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default ServiceSlotManager;

