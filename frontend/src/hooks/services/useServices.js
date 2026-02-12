import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useSocket } from '../../contexts/SocketContext';
import { useNavigate } from 'react-router-dom';
import { convertSlotsToFormFormat, convertSlotsToBackendFormat, validateSlot } from '../../utils/services/serviceHelpers';

export const useServices = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filterLocation, setFilterLocation] = useState('');
  const [showPreviousServices, setShowPreviousServices] = useState(false);
  const [previousServices, setPreviousServices] = useState([]);
  const [loadingPrevious, setLoadingPrevious] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user')) || null;
  const token = localStorage.getItem('token');
  const isSeller = user?.role === 'seller';

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    location: '',
    availableSlots: [],
    images: []
  });
  const [slotInput, setSlotInput] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const slotInputRef = useRef(null);

  const { socket } = useSocket();

  const fetchServices = useCallback(async () => {
    try {
      setLoading(true);
      if (isSeller) {
        const res = await axios.get('/api/services/mine', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setServices(res.data);
      } else {
        const res = await axios.get('/api/services');
        setServices(res.data);
      }
    } catch (err) {
      console.error('Error fetching services:', err);
      setError(isSeller ? 'Failed to load your services' : 'Failed to load services');
    } finally {
      setLoading(false);
    }
  }, [isSeller, token]);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  useEffect(() => {
    if (!socket) return;
    
    const handleServicesUpdate = () => {
      if (isSeller) {
        axios.get('/api/services/mine', { headers: { Authorization: `Bearer ${token}` } })
          .then(res => setServices(res.data))
          .catch(() => {});
      } else {
        axios.get('/api/services')
          .then(res => setServices(res.data))
          .catch(() => {});
      }
    };

    socket.on('services-updated', handleServicesUpdate);

    return () => {
      socket.off('services-updated', handleServicesUpdate);
    };
  }, [socket, isSeller, token]);

  const uniqueLocations = useMemo(() => {
    const servicesToUse = showPreviousServices ? previousServices : services;
    const locations = servicesToUse
      .map(s => s.location)
      .filter(loc => loc && loc.trim() !== '')
      .map(loc => loc.trim());
    return [...new Set(locations)].sort();
  }, [services, previousServices, showPreviousServices]);

  const filteredServices = useMemo(() => {
    const servicesToFilter = showPreviousServices ? previousServices : services;
    let filtered = servicesToFilter;

    if (!isSeller) {
      filtered = filtered.filter(s => {
        const providerId = s.provider?._id || s.provider;
        return !(providerId && user?.id && providerId === user?.id);
      });
    }

    if (filterLocation) {
      filtered = filtered.filter(s => {
        const serviceLocation = (s.location || '').toLowerCase().trim();
        return serviceLocation.includes(filterLocation.toLowerCase().trim());
      });
    }

    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(s => {
        return (
          (s.name || '').toLowerCase().includes(q) ||
          (s.description || '').toLowerCase().includes(q) ||
          (s.location || '').toLowerCase().includes(q)
        );
      });
    }

    if (!isSeller) {
      filtered = filtered.filter(s => {
        const availableSlots = s.availableSlots || [];
        return availableSlots.length > 0;
      });
    }

    return filtered;
  }, [services, previousServices, showPreviousServices, search, filterLocation, isSeller, user?.id]);

  const handleEdit = useCallback(async (service) => {
    setEditId(service._id);
    try {
      const res = await axios.get(`/api/services/${service._id}/edit`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const rawService = res.data;
      const slotsForForm = convertSlotsToFormFormat(rawService.availableSlots);
      
      setFormData({
        name: rawService.name || '',
        description: rawService.description || '',
        price: rawService.price || '',
        location: rawService.location || '',
        availableSlots: slotsForForm,
        images: Array.isArray(rawService.images) ? rawService.images : (rawService.images ? [rawService.images] : [])
      });
      setShowAddForm(true);
    } catch (err) {
      console.error('Error loading service for edit:', err);
      toast.error('Failed to load service data for editing');
      setFormData({
        name: service.name || '',
        description: service.description || '',
        price: service.price || '',
        location: service.location || '',
        availableSlots: Array.isArray(service.availableSlots) ? service.availableSlots : [],
        images: Array.isArray(service.images) ? service.images : (service.images ? [service.images] : [])
      });
      setShowAddForm(true);
    }
  }, [token]);

  useEffect(() => {
    if (isSeller) {
      window.serviceEditHandler = handleEdit;
    }
    return () => {
      delete window.serviceEditHandler;
    };
  }, [isSeller, handleEdit]);

  const handleDelete = async (serviceId) => {
    if (!window.confirm('Are you sure you want to delete this service?')) return;
    setDeleting(serviceId);
    try {
      await axios.delete(`/api/services/${serviceId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setServices(services.filter(s => s._id !== serviceId));
      toast.success('Service deleted successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete service');
    } finally {
      setDeleting(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const slotsForBackend = convertSlotsToBackendFormat(formData.availableSlots);
      
      const payload = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        location: formData.location,
        availableSlots: slotsForBackend,
        images: Array.isArray(formData.images) ? formData.images : (formData.images ? [formData.images] : [])
      };

      if (editId) {
        await axios.put(`/api/services/${editId}`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
        await fetchServices();
        toast.success('Service updated successfully');
      } else {
        await axios.post('/api/services', payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
        await fetchServices();
        toast.success('Service created successfully');
      }

      setFormData({
        name: '',
        description: '',
        price: '',
        location: '',
        availableSlots: [],
        images: []
      });
      setSlotInput('');
      setImageFile(null);
      setShowAddForm(false);
      setEditId(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save service');
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (event) => {
    const files = Array.from(event.target.files);
    if (files.length === 0) return;

    try {
      const formDataObj = new FormData();
      files.forEach(file => {
        formDataObj.append('images', file);
      });

      const res = await axios.post('/api/upload', formDataObj, {
        headers: { 
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`
        }
      });

      const data = res.data;
      let newUrls = [];
      if (data.imageUrls && Array.isArray(data.imageUrls)) {
        newUrls = data.imageUrls;
      } else if (data.imageUrl) {
        newUrls = [data.imageUrl];
      } else {
        throw new Error('Unexpected upload response');
      }

      setFormData(prev => ({
        ...prev,
        images: [...(prev.images || []), ...newUrls]
      }));
      toast.success(`Successfully uploaded ${newUrls.length} image(s)!`);
      setImageFile(null);
    } catch (err) {
      console.error('Image upload failed:', err?.response?.data || err.message);
      toast.error(`Failed to upload images: ${err?.response?.data?.error || err.message}`);
    }
  };

  const addSlot = useCallback((e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
      e.nativeEvent?.stopImmediatePropagation();
    }
    
    const currentInput = slotInputRef.current?.value || slotInput;
    const inputValue = currentInput?.trim();
    
    const validation = validateSlot(inputValue, formData.availableSlots);
    if (!validation.valid) {
      toast.error(validation.error);
      return;
    }
    
    setFormData(prev => ({
      ...prev,
      availableSlots: [...(prev.availableSlots || []), validation.normalizedSlot]
    }));
    
    setSlotInput('');
    if (slotInputRef.current) {
      slotInputRef.current.value = '';
    }
    toast.success('Slot added successfully');
  }, [slotInput, formData.availableSlots]);

  const removeSlot = (idx) => {
    setFormData(prev => ({
      ...prev,
      availableSlots: (prev.availableSlots || []).filter((_, i) => i !== idx)
    }));
  };

  const handleBook = (service) => {
    if (!token) {
      toast.error('Please login to book a service');
      navigate('/login');
      return;
    }
    navigate('/delivery-details', { state: { service } });
  };

  const resetForm = useCallback(() => {
    setFormData({
      name: '',
      description: '',
      price: '',
      location: '',
      availableSlots: [],
      images: []
    });
    setSlotInput('');
    setImageFile(null);
    setEditId(null);
    setShowAddForm(false);
  }, []);

  const openAddForm = useCallback(() => {
    resetForm();
    setShowAddForm(true);
  }, [resetForm]);

  return {
    // State
    services,
    loading,
    error,
    search,
    setSearch,
    filterLocation,
    setFilterLocation,
    showPreviousServices,
    setShowPreviousServices,
    previousServices,
    loadingPrevious,
    showAddForm,
    setShowAddForm,
    editId,
    deleting,
    saving,
    formData,
    setFormData,
    slotInput,
    setSlotInput,
    imageFile,
    setImageFile,
    slotInputRef,
    isSeller,
    uniqueLocations,
    filteredServices,
    // Handlers
    fetchServices,
    handleEdit,
    handleDelete,
    handleSubmit,
    handleImageUpload,
    addSlot,
    removeSlot,
    handleBook,
    resetForm,
    openAddForm
  };
};

