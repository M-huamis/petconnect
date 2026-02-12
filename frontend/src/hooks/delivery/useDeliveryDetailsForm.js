import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useCart } from '../../contexts/CartContext';
import { TIME_SLOTS, DEFAULT_COUNTRY } from '../../utils/delivery/deliveryConstants';
import { validateDeliveryForm, getServiceTimeSlots } from '../../utils/delivery/deliveryHelpers';

export const useDeliveryDetailsForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { pet, service, product, lostfound, orderType, cartItem } = location.state || {};
  const { removeFromCart, cart } = useCart();
  
  const [formData, setFormData] = useState({
    contactNumber: '',
    preferredTime: '',
    deliveryAddress: '',
    city: '',
    postalCode: '',
    country: DEFAULT_COUNTRY,
    deliveryInstructions: '',
    message: '',
    deliveryType: 'delivery'
  });
  
  const isService = !!service;
  const isProduct = !!product;
  const isLostFound = !!lostfound;

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [showTimeSlots, setShowTimeSlots] = useState(false);
  const [serviceData, setServiceData] = useState(service);
  
  const item = (isService && serviceData) ? serviceData : (service || product || pet || lostfound);

  const fetchServiceDetails = useCallback(async () => {
    if (isService && service?._id) {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`/api/services/${service._id}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        if (response.data) {
          setServiceData(response.data);
        }
      } catch (error) {
        console.error('Failed to fetch service details:', error);
        setServiceData(service);
      }
    }
  }, [isService, service]);

  useEffect(() => {
    if (isService) {
      fetchServiceDetails();
    }
  }, [isService, fetchServiceDetails]);

  useEffect(() => {
    if (!pet && !service && !product && !lostfound) {
      navigate(product ? '/store' : (service ? '/services' : (lostfound ? '/lostfound' : '/pets')));
    }
  }, [pet, service, product, lostfound, navigate]);

  const availableTimeSlots = isService ? getServiceTimeSlots(serviceData) : TIME_SLOTS;

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  }, [errors]);

  const validate = useCallback(() => {
    const newErrors = validateDeliveryForm(formData, isProduct);
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData, isProduct]);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    
    if (!validate()) {
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('Please login to proceed');
      navigate('/login');
      return;
    }

    setSubmitting(true);

    try {
      if (isService) {
        // Backend expects date and notes, and service ID in URL
        // Use preferredTime as date if available, otherwise use current date
        const bookingDate = formData.preferredTime 
          ? new Date(formData.preferredTime).toISOString()
          : new Date().toISOString();
        
        const bookingData = {
          date: bookingDate,
          notes: formData.message || formData.deliveryInstructions || ''
        };

        await axios.post(`/api/services/${service._id}/book`, bookingData, {
          headers: { Authorization: `Bearer ${token}` }
        });

        toast.success('Service booked successfully!');
        navigate('/thank-you', {
          state: {
            orderType: 'service',
            itemName: service.name || 'Service'
          }
        });
      } else if (isProduct) {
        // Get quantity from cartItem if available, otherwise default to 1
        const quantity = cartItem?.quantity || 1;
        
        const inquiryData = {
          petId: product._id, // Backend expects petId for all order types
          contactNumber: formData.contactNumber,
          preferredTime: formData.preferredTime || 'Anytime',
          deliveryAddress: formData.deliveryAddress,
          city: formData.city,
          postalCode: formData.postalCode,
          country: formData.country,
          deliveryInstructions: formData.deliveryInstructions,
          message: formData.message,
          deliveryType: formData.deliveryType,
          orderType: 'product',
          quantity: quantity // Include quantity in inquiry data
        };

        await axios.post('/api/pet-inquiries', inquiryData, {
          headers: { Authorization: `Bearer ${token}` }
        });

        // Remove item from cart after successful order
        // Find the cart item by productId
        const itemToRemove = cart.find(item => 
          item.productId === product._id || 
          (cartItem && (item.productId === cartItem.productId || item.petId === cartItem.productId))
        );
        if (itemToRemove) {
          const itemId = itemToRemove.productId || itemToRemove.petId;
          if (itemId) {
            removeFromCart(itemId);
          }
        }

        toast.success('Product inquiry submitted successfully!');
        navigate('/thank-you', {
          state: {
            orderType: 'product',
            itemName: product.name || 'Product'
          }
        });
      } else if (isLostFound) {
        const inquiryData = {
          petId: lostfound._id, // Backend expects petId for all order types
          contactNumber: formData.contactNumber,
          preferredTime: formData.preferredTime || 'Anytime',
          deliveryAddress: formData.deliveryAddress,
          city: formData.city,
          postalCode: formData.postalCode,
          country: formData.country,
          deliveryInstructions: formData.deliveryInstructions,
          message: formData.message,
          deliveryType: formData.deliveryType,
          orderType: 'lostfound'
        };

        await axios.post('/api/pet-inquiries', inquiryData, {
          headers: { Authorization: `Bearer ${token}` }
        });

        toast.success('Lost & Found inquiry submitted successfully!');
        navigate('/buyer-inquiries');
      } else {
        const inquiryData = {
          petId: pet._id,
          contactNumber: formData.contactNumber,
          preferredTime: formData.preferredTime,
          deliveryAddress: formData.deliveryAddress,
          city: formData.city,
          postalCode: formData.postalCode,
          country: formData.country,
          deliveryInstructions: formData.deliveryInstructions,
          message: formData.message,
          deliveryType: formData.deliveryType,
          orderType: orderType || 'adoption'
        };

        await axios.post('/api/pet-inquiries', inquiryData, {
          headers: { Authorization: `Bearer ${token}` }
        });

        // Remove pet from cart after successful inquiry
        const petItemToRemove = cart.find(item => 
          item.petId === pet._id || 
          item.productId === pet._id ||
          (item.pet && item.pet._id === pet._id)
        );
        if (petItemToRemove) {
          const petItemId = petItemToRemove.petId || petItemToRemove.productId;
          if (petItemId) {
            removeFromCart(petItemId);
          }
        }

        toast.success('Pet inquiry submitted successfully!');
        navigate('/thank-you', {
          state: {
            orderType: orderType || 'pet',
            itemName: pet.name || 'Pet'
          }
        });
      }
    } catch (error) {
      console.error('Form submission error:', error);
      const errorMessage = error.response?.data?.message || 'Failed to submit. Please try again.';
      toast.error(errorMessage);
    } finally {
      setSubmitting(false);
    }
  }, [validate, isService, isProduct, isLostFound, service, product, pet, lostfound, formData, orderType, cart, removeFromCart, navigate]);

  return {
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
  };
};


