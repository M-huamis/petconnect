import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDeliveryDetailsForm } from '../hooks/delivery/useDeliveryDetailsForm';
import ItemDisplaySection from '../components/delivery/ItemDisplaySection';
import ContactInfoSection from '../components/delivery/ContactInfoSection';
import TimeSlotSelector from '../components/delivery/TimeSlotSelector';
import DeliveryInfoSection from '../components/delivery/DeliveryInfoSection';

const DeliveryDetailsForm = () => {
  const navigate = useNavigate();
  
  const {
    formData,
    setFormData,
    errors,
    submitting,
    showTimeSlots,
    setShowTimeSlots,
    serviceData,
    item,
    isService,
    isProduct,
    isLostFound,
    availableTimeSlots,
    handleChange,
    handleSubmit
  } = useDeliveryDetailsForm();

  if (!item) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-600">No item selected. Redirecting...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-10 px-4" style={{ background: 'linear-gradient(to bottom right, #FAF9F6, #FAF9F6)' }}>
      <div className="max-w-3xl mx-auto">
        <ItemDisplaySection 
          item={item} 
          isService={isService} 
          isProduct={isProduct} 
          isLostFound={isLostFound} 
        />

        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-md p-6 space-y-6">
          <ContactInfoSection 
            formData={formData}
            errors={errors}
            handleChange={handleChange}
          />

          <TimeSlotSelector
            formData={formData}
            errors={errors}
            handleChange={handleChange}
            showTimeSlots={showTimeSlots}
            setShowTimeSlots={setShowTimeSlots}
            availableTimeSlots={availableTimeSlots}
            isProduct={isProduct}
            isService={isService}
          />

          <DeliveryInfoSection
            formData={formData}
            errors={errors}
            handleChange={handleChange}
            isProduct={isProduct}
            isService={isService}
          />

          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={() => isService ? navigate('/services') : (isProduct ? navigate('/store') : (isLostFound ? navigate('/lostfound') : navigate('/pets')))}
              className="flex-1 px-4 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`flex-1 px-4 py-3 rounded-lg font-semibold text-white transition-colors ${
                submitting
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-yellow-600 hover:bg-yellow-700'
              }`}
            >
              {submitting ? 'Submitting...' : (isService ? 'Book Service' : 'Submit Request')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DeliveryDetailsForm;
