import React from 'react';

const HealthRecordForm = ({ formData, setFormData, onSubmit, submitting, petId }) => {
  if (!formData) return null;

  return (
    <div 
      className="bg-gray-50 rounded-[2rem] p-4 border-2 border-gray-200 space-y-3"
      onKeyDown={(e) => {
        if (e.key === 'Enter' && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'INPUT' && e.target.type !== 'submit') {
          e.preventDefault();
        }
      }}
    >
      {/* Vaccination Section */}
      <div className="space-y-2">
        <label className="block text-xs font-semibold text-gray-700 mb-1.5">
          Vaccination
        </label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <div>
            <label className="block text-[10px] font-medium text-gray-600 mb-1">
              Name
            </label>
            <input
              type="text"
              value={formData.vaccinationName || ''}
              onChange={(e) => setFormData({ ...formData, vaccinationName: e.target.value })}
              placeholder="Rabies"
              className="w-full px-3 py-2 text-xs border-2 border-gray-300 rounded-[1.5rem] focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all"
            />
          </div>
          <div>
            <label className="block text-[10px] font-medium text-gray-600 mb-1">
              Date
            </label>
            <input
              type="date"
              value={formData.vaccinationDate || ''}
              onChange={(e) => setFormData({ ...formData, vaccinationDate: e.target.value })}
              className="w-full px-3 py-2 text-xs border-2 border-gray-300 rounded-[1.5rem] focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all"
            />
          </div>
          <div>
            <label className="block text-[10px] font-medium text-gray-600 mb-1">
              Next Due
            </label>
            <input
              type="date"
              value={formData.nextDueDate || ''}
              onChange={(e) => setFormData({ ...formData, nextDueDate: e.target.value })}
              className="w-full px-3 py-2 text-xs border-2 border-gray-300 rounded-[1.5rem] focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all"
            />
          </div>
        </div>
      </div>

      {/* Weight Record Section */}
      <div className="space-y-2 border-t border-gray-200 pt-3">
        <label className="block text-xs font-semibold text-gray-700 mb-1.5">
          Weight Record
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <div>
            <label className="block text-[10px] font-medium text-gray-600 mb-1">
              Weight (kg)
            </label>
            <input
              type="number"
              step="0.1"
              value={formData.weight || ''}
              onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
              placeholder="25.5"
              className="w-full px-3 py-2 text-xs border-2 border-gray-300 rounded-[1.5rem] focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all"
            />
          </div>
          <div>
            <label className="block text-[10px] font-medium text-gray-600 mb-1">
              Date
            </label>
            <input
              type="date"
              value={formData.weightDate || ''}
              onChange={(e) => setFormData({ ...formData, weightDate: e.target.value })}
              className="w-full px-3 py-2 text-xs border-2 border-gray-300 rounded-[1.5rem] focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all"
            />
          </div>
        </div>
      </div>

      {/* Allergy Section */}
      <div className="space-y-2 border-t border-gray-200 pt-3">
        <label className="block text-xs font-semibold text-gray-700 mb-1.5">
          Allergy
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <div>
            <label className="block text-[10px] font-medium text-gray-600 mb-1">
              Allergen
            </label>
            <input
              type="text"
              value={formData.allergen || ''}
              onChange={(e) => setFormData({ ...formData, allergen: e.target.value })}
              placeholder="Pollen"
              className="w-full px-3 py-2 text-xs border-2 border-gray-300 rounded-[1.5rem] focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all"
            />
          </div>
          <div>
            <label className="block text-[10px] font-medium text-gray-600 mb-1">
              Severity
            </label>
            <select
              value={formData.allergySeverity || 'mild'}
              onChange={(e) => setFormData({ ...formData, allergySeverity: e.target.value })}
              className="w-full px-3 py-2 text-xs border-2 border-gray-300 rounded-[1.5rem] focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all"
            >
              <option value="mild">Mild</option>
              <option value="moderate">Moderate</option>
              <option value="severe">Severe</option>
            </select>
          </div>
        </div>
      </div>

      {/* Chronic Condition Section */}
      <div className="space-y-2 border-t border-gray-200 pt-3">
        <label className="block text-xs font-semibold text-gray-700 mb-1.5">
          Chronic Condition
        </label>
        <input
          type="text"
          value={formData.chronicCondition || ''}
          onChange={(e) => setFormData({ ...formData, chronicCondition: e.target.value })}
          placeholder="Diabetes"
          className="w-full px-3 py-2 text-xs border-2 border-gray-300 rounded-[1.5rem] focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all"
        />
      </div>

      {/* Submit Button */}
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (onSubmit && petId) {
            try {
              await onSubmit(petId);
            } catch (error) {
              console.error('Error submitting form:', error);
            }
          } else {
            console.error('onSubmit or petId is missing', { onSubmit: !!onSubmit, petId });
          }
        }}
        className="w-full"
      >
        <div className="flex flex-col items-center pt-3 border-t border-gray-200">
          <button
            type="submit"
            disabled={submitting || !petId}
            className={`px-6 py-2 rounded-[1.5rem] text-xs font-semibold shadow-md transition-all ${
              submitting || !petId
                ? 'bg-gray-400 text-white cursor-not-allowed'
                : 'bg-yellow-600 hover:bg-yellow-700 text-white hover:shadow-lg hover:scale-105'
            }`}
          >
            {submitting ? (
              <span className="flex items-center gap-1.5 text-xs">
                <span className="animate-spin">⏳</span>
                Submitting...
              </span>
            ) : (
              'Submit Record'
            )}
          </button>
          <p className="text-[9px] text-gray-500 text-center mt-2">
            * Data will only be saved when you click "Submit Record"
          </p>
        </div>
      </form>
    </div>
  );
};

export default HealthRecordForm;

