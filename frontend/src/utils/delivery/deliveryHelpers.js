export const validateDeliveryForm = (formData, isProduct) => {
  const errors = {};
  
  if (!formData.contactNumber.trim()) {
    errors.contactNumber = 'Contact number is required';
  } else if (!/^[0-9+\-\s()]+$/.test(formData.contactNumber)) {
    errors.contactNumber = 'Please enter a valid contact number';
  }
  
  if (!isProduct && !formData.preferredTime.trim()) {
    errors.preferredTime = 'Preferred time is required';
  }
  
  if (formData.deliveryType === 'delivery') {
    if (!formData.deliveryAddress.trim()) {
      errors.deliveryAddress = 'Delivery address is required';
    }
    
    if (!formData.city.trim()) {
      errors.city = 'City is required';
    }
    
    if (!formData.postalCode.trim()) {
      errors.postalCode = 'Postal code is required';
    }
  }

  return errors;
};

export const getServiceTimeSlots = (serviceData) => {
  if (!serviceData?.availableSlots || !Array.isArray(serviceData.availableSlots)) {
    return [];
  }
  
  const now = new Date();
  return serviceData.availableSlots
    .map(slot => {
      const slotDate = new Date(slot);
      return slotDate;
    })
    .filter(slotDate => slotDate > now)
    .sort((a, b) => a - b)
    .map(slotDate => {
      return slotDate.toLocaleString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
    });
};


