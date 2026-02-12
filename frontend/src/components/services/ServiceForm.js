import React from 'react';
import { SERVICE_TEMPLATES } from '../../utils/services/serviceConstants';
import ServiceSlotManager from './ServiceSlotManager';

const ServiceForm = ({
  editId,
  formData,
  setFormData,
  slotInput,
  setSlotInput,
  slotInputRef,
  saving,
  onClose,
  onSubmit,
  onAddSlot,
  onRemoveSlot,
  onImageUpload
}) => {
  const handleTemplate = (e) => {
    const val = e.target.value;
    const t = SERVICE_TEMPLATES.find(t => t.name === val);
    if (t) {
      setFormData({ 
        ...formData, 
        name: t.name, 
        description: t.description, 
        price: String(t.price) 
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose}></div>
      <div className="relative bg-white rounded-2xl shadow-lg max-w-2xl w-full p-6 mx-4 overflow-y-auto max-h-[90vh] [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <button
          className="absolute top-4 right-4 text-2xl font-bold text-gray-500 hover:text-gray-700"
          onClick={onClose}
        >
          ×
        </button>
        
        <h2 className="text-2xl font-bold text-yellow-900 mb-4">
          {editId ? 'Edit Service' : 'Add New Service'}
        </h2>

        <form onSubmit={onSubmit} className="space-y-4">
          {/* Quick templates */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Quick Templates (Optional)</label>
            <select className="w-full p-2 border rounded" onChange={handleTemplate} defaultValue="">
              <option value="" disabled>Select a template (optional)</option>
              {SERVICE_TEMPLATES.map(t => (
                <option key={t.name} value={t.name}>{t.name}</option>
              ))}
            </select>
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Service Photos</label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={onImageUpload}
              className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-yellow-500"
            />
            {formData.images && formData.images.length > 0 && (
              <div className="mt-2 grid grid-cols-3 gap-2">
                {formData.images.map((img, idx) => (
                  <div key={idx} className="relative">
                    <img 
                      src={img} 
                      alt={`Service ${idx + 1}`}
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
              <label className="block text-sm font-medium text-gray-700 mb-1">Service Name *</label>
              <input
                type="text"
                placeholder="Enter service name"
                className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-yellow-500"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price (Rs) *</label>
              <input
                type="number"
                placeholder="Enter price"
                className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-yellow-500"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
            <input
              type="text"
              placeholder="Enter location"
              className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-yellow-500"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              placeholder="Enter service description"
              className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-yellow-500"
              rows="3"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          {/* Available slots builder */}
          <ServiceSlotManager
            availableSlots={formData.availableSlots}
            slotInput={slotInput}
            setSlotInput={setSlotInput}
            slotInputRef={slotInputRef}
            onAddSlot={onAddSlot}
            onRemoveSlot={onRemoveSlot}
          />

          <button
            type="submit"
            className="w-full px-4 py-2 bg-yellow-700 text-white rounded-lg hover:bg-yellow-800 transition disabled:opacity-50"
            disabled={saving}
          >
            {saving ? 'Saving...' : (editId ? 'Update Service' : 'Create Service')}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ServiceForm;

