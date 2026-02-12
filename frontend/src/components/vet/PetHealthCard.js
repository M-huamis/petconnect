import React from 'react';
import { MdPets, MdCancel, MdDelete, MdAdd } from 'react-icons/md';

const PetHealthCard = ({
  item,
  petId,
  isExpanded,
  isRecentlyUpdated,
  currentRecord,
  onExpand,
  onCollapse,
  onDelete,
  showAddForm,
  onToggleAddForm,
  children // Expanded content
}) => {
  const pet = item.pet;
  
  return (
    <div
      className={`pet-health-card bg-white rounded-[1.5rem] border-2 shadow-sm transition-all duration-300 ${
        isExpanded
          ? 'border-yellow-500 bg-yellow-50'
          : isRecentlyUpdated
          ? 'border-green-400 bg-green-50'
          : 'border-gray-200 hover:border-yellow-400 hover:shadow-md cursor-pointer'
      }`}
    >
      {/* Card Header */}
      <div
        onClick={!isExpanded ? onExpand : undefined}
        className={`p-3 transition-all ${!isExpanded ? 'cursor-pointer hover:bg-gray-50' : ''}`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="h-10 w-10 rounded-full bg-yellow-100 flex items-center justify-center flex-shrink-0">
              <MdPets className="text-xl text-yellow-600" />
            </div>
            
            <div className="flex-1 min-w-0">
              <h3 className="text-base font-semibold text-gray-900 capitalize truncate">
                {pet?.name || 'Unknown Pet'}
              </h3>
              <div className="flex items-center gap-3 mt-0.5">
                <p className="text-xs text-gray-500 truncate">
                  {item.owner?.name || 'Unknown Owner'}
                </p>
              </div>
            </div>
          </div>
          
          {/* Badges and Actions */}
          <div className="flex items-center gap-1.5 flex-shrink-0">
            {isRecentlyUpdated && (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-green-500 text-white animate-pulse">
                ✓
              </span>
            )}
            {currentRecord?.medicalNotes?.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-blue-100 text-blue-700">
                {currentRecord.medicalNotes.length}
              </span>
            )}
            {currentRecord?.vaccinations?.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-green-100 text-green-700">
                {currentRecord.vaccinations.length}
              </span>
            )}
            {currentRecord?.allergies?.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-red-100 text-red-700">
                {currentRecord.allergies.length}
              </span>
            )}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(petId, e);
              }}
              className="h-6 w-6 rounded-full bg-red-100 hover:bg-red-200 text-red-600 flex items-center justify-center transition-colors flex-shrink-0"
              title="Delete Pet Health Records"
            >
              <MdDelete className="text-xs" />
            </button>
            {isExpanded && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onCollapse();
                }}
                className="h-6 w-6 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition-colors flex-shrink-0"
                title="Collapse"
              >
                <MdCancel className="text-sm" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="px-3 pb-3 border-t border-gray-200 pt-3 animate-in slide-in-from-top duration-300">
          {/* Toggle Add Form Button */}
          <div className="mb-3">
            <div className="flex items-center justify-center mb-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleAddForm();
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                  showAddForm
                    ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    : 'bg-yellow-600 hover:bg-yellow-700 text-white'
                }`}
              >
                <MdAdd className="text-xs" />
                {showAddForm ? 'Hide' : 'Add Record'}
              </button>
            </div>
            {children}
          </div>
        </div>
      )}
    </div>
  );
};

export default PetHealthCard;

