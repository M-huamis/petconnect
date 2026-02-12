import React from 'react';
import { SPECIES_OPTIONS } from '../../utils/adoption/adoptionConstants';

const AdoptionForm = ({
  formData,
  setFormData,
  showAddForm,
  setShowAddForm,
  saving,
  handleImageUpload,
  handleSubmit,
  onClose
}) => {
  if (!showAddForm) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose}></div>
      <div className="relative bg-white rounded-2xl shadow-lg max-w-2xl w-full p-6 mx-4 overflow-y-auto max-h-[90vh]">
        <button
          className="absolute top-4 right-4 text-2xl font-bold text-gray-500 hover:text-gray-700"
          onClick={onClose}
        >
          ×
        </button>
        
        <h2 className="text-2xl font-bold text-yellow-900 mb-4">Add Pet for Adoption</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Pet Photos</label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-yellow-500"
            />
            {formData.images && formData.images.length > 0 && (
              <div className="mt-2 grid grid-cols-3 gap-2">
                {formData.images.map((img, idx) => (
                  <div key={idx} className="relative">
                    <img
                      src={img}
                      alt={`Pet ${idx + 1}`}
                      className="w-full h-20 object-cover rounded border"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setFormData({
                          ...formData,
                          images: formData.images.filter((_, i) => i !== idx)
                        });
                      }}
                      className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Pet Name *</label>
              <input
                type="text"
                placeholder="Enter pet name"
                className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-yellow-500"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Species *</label>
              <select
                className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-yellow-500"
                value={formData.species}
                onChange={(e) => setFormData({ ...formData, species: e.target.value })}
                required
              >
                <option value="">Select Species</option>
                {SPECIES_OPTIONS.map(option => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
              {formData.species === 'Other' && (
                <input
                  type="text"
                  placeholder="Enter custom species"
                  className="w-full p-2 border rounded mt-2 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  value={formData.customSpecies}
                  onChange={(e) => setFormData({ ...formData, customSpecies: e.target.value })}
                  required
                />
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Breed</label>
              <input
                type="text"
                placeholder="Enter breed"
                className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-yellow-500"
                value={formData.breed}
                onChange={(e) => setFormData({ ...formData, breed: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
              <input
                type="text"
                placeholder="e.g., 2 years or 6 months"
                className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-yellow-500"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Gender *</label>
              <select
                className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-yellow-500"
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                required
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Unknown">Unknown</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Vaccination Status</label>
              <select
                className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-yellow-500"
                value={formData.vaccinationStatus}
                onChange={(e) => setFormData({ ...formData, vaccinationStatus: e.target.value })}
              >
                <option value="Yes">Yes</option>
                <option value="No">No</option>
                <option value="Partially">Partially</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              placeholder="Enter pet description"
              className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-yellow-500"
              rows="3"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="border-t border-gray-200 pt-4 mt-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Contact Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Address *</label>
                <input
                  type="text"
                  placeholder="Enter your address"
                  className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  value={formData.sellerAddress}
                  onChange={(e) => setFormData({ ...formData, sellerAddress: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mobile Number *</label>
                <input
                  type="tel"
                  placeholder="Enter mobile number"
                  className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  value={formData.sellerPhone}
                  onChange={(e) => setFormData({ ...formData, sellerPhone: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address *</label>
                <input
                  type="email"
                  placeholder="Enter email address"
                  className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  value={formData.sellerEmail}
                  onChange={(e) => setFormData({ ...formData, sellerEmail: e.target.value })}
                  required
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-yellow-700 text-white rounded-lg hover:bg-yellow-800 transition disabled:opacity-50"
              disabled={saving}
            >
              {saving ? 'Submitting...' : 'Add Pet for Adoption'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdoptionForm;


