import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useSocket } from '../../contexts/SocketContext';
import { combinePetsFromRecordsAndAppointments, filterPets } from '../../utils/vet/vetHelpers';

export const useVetPetHealthMonitor = () => {
  const navigate = useNavigate();
  const { socket } = useSocket();
  
  // State
  const [healthRecords, setHealthRecords] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [expandedPetId, setExpandedPetId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [lastSubmitted, setLastSubmitted] = useState(null);
  const [formData, setFormData] = useState({
    vaccinationName: '',
    vaccinationDate: '',
    nextDueDate: '',
    weight: '',
    weightDate: '',
    allergen: '',
    allergySeverity: 'mild',
    chronicCondition: ''
  });

  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('user')) || null;
    } catch {
      return null;
    }
  }, []);
  
  const token = useMemo(() => localStorage.getItem('token'), []);

  useEffect(() => {
    if (!user || user.role !== 'vet' || !token) {
      toast.error('Please log in as a vet to view pet health records.');
      navigate('/login');
    }
  }, [user, token, navigate]);

  const fetchWithAuth = useCallback(async (url, options = {}) => {
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    };
    
    try {
      const res = await fetch(url, { ...options, headers });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        const errorMessage = errorData.message || `Request failed with status ${res.status}`;
        console.error('API Error:', url, res.status, errorMessage);
        throw new Error(errorMessage);
      }
      return res.json();
    } catch (err) {
      if (err.message.includes('Failed to fetch') || err.message.includes('NetworkError')) {
        throw new Error('Cannot connect to server. Please check if backend is running.');
      }
      throw err;
    }
  }, [token]);

  const loadHealthRecords = useCallback(async () => {
    if (!user?.vetProfileId) return;
    setLoading(true);
    try {
      const timestamp = new Date().getTime();
      const data = await fetchWithAuth(`/api/vet-portal/health-records/${user.vetProfileId}?t=${timestamp}`);
      setHealthRecords(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(err.message || 'Failed to load health records');
    } finally {
      setLoading(false);
    }
  }, [user, fetchWithAuth]);

  const loadAppointments = useCallback(async () => {
    if (!user?.vetProfileId) return;
    try {
      const data = await fetchWithAuth(`/api/appointments/vet/${user.vetProfileId}`);
      setAppointments(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load appointments:', err);
    }
  }, [user, fetchWithAuth]);

  useEffect(() => {
    loadHealthRecords();
    loadAppointments();
  }, [loadHealthRecords, loadAppointments]);

  useEffect(() => {
    if (!socket || !user?.vetProfileId) return;
    const refresh = () => {
      loadHealthRecords();
      loadAppointments();
    };
    socket.emit('join-room', `vet-${user.vetProfileId}`);
    socket.on('health-records-updated', refresh);
    socket.on('appointments-updated', refresh);
    return () => {
      socket.emit('leave-room', `vet-${user.vetProfileId}`);
      socket.off('health-records-updated', refresh);
      socket.off('appointments-updated', refresh);
    };
  }, [socket, user, loadHealthRecords, loadAppointments]);

  useEffect(() => {
    if (!expandedPetId) return;

    const handleClickOutside = (event) => {
      const clickedElement = event.target;
      const isInsideCard = clickedElement.closest('.pet-health-card');
      
      if (!isInsideCard) {
        setExpandedPetId(null);
        setSelectedRecord(null);
        setShowAddForm(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [expandedPetId]);

  // Computed values
  const allPets = useMemo(() => {
    return combinePetsFromRecordsAndAppointments(healthRecords, appointments);
  }, [healthRecords, appointments]);

  const filteredPets = useMemo(() => {
    return filterPets(allPets, searchQuery, filterStatus);
  }, [allPets, searchQuery, filterStatus]);

  // Handlers
  const handleDeletePet = useCallback(async (petId, e) => {
    if (e) {
      e.stopPropagation();
    }
    
    const petItem = filteredPets.find(item => {
      const itemPetId = item.pet?._id || item.pet?.name || '';
      const itemPetName = item.pet?.name || '';
      return itemPetId === petId || 
             itemPetId?.toString() === petId?.toString() ||
             itemPetName === petId ||
             itemPetName?.toLowerCase() === petId?.toString().toLowerCase();
    });

    if (!petItem) {
      toast.error('Pet not found. Please refresh the page.');
      return;
    }

    const petName = petItem?.pet?.name || petItem?.healthRecord?.pet?.name || 'this pet';
    
    if (!window.confirm(`Are you sure you want to delete all health records for "${petName}"? This action cannot be undone and will remove all vaccinations, weight records, allergies, and medical notes.`)) {
      return;
    }

    try {
      let actualPetId = null;
      let ownerId = null;
      let petNameForRequest = '';

      if (petItem?.healthRecord?.pet?._id) {
        actualPetId = petItem.healthRecord.pet._id;
        petNameForRequest = petItem.healthRecord.pet.name || '';
      } else if (petItem?.pet?._id) {
        actualPetId = petItem.pet._id;
        petNameForRequest = petItem.pet.name || '';
      }

      if (!petNameForRequest) {
        petNameForRequest = petItem?.pet?.name || '';
      }

      if (!ownerId && petItem?.healthRecord?.owner?._id) {
        ownerId = petItem.healthRecord.owner._id;
      } else if (!ownerId && petItem?.owner?._id) {
        ownerId = petItem.owner._id;
      }

      const requestBody = actualPetId && /^[0-9a-fA-F]{24}$/.test(actualPetId.toString()) && petItem?.healthRecord
        ? { petId: actualPetId, vetId: user?.vetProfileId }
        : { petName: petNameForRequest.trim(), ownerId: ownerId, vetId: user?.vetProfileId };

      await fetchWithAuth('/api/vet-portal/health-records', {
        method: 'DELETE',
        body: JSON.stringify(requestBody),
      });

      toast.success(`Health records for ${petNameForRequest} deleted successfully`);
      
      if (expandedPetId === petId) {
        setExpandedPetId(null);
        setSelectedRecord(null);
        setShowAddForm(false);
      }
      
      await loadHealthRecords();
    } catch (err) {
      toast.error(err.message || 'Failed to delete pet health records');
    }
  }, [filteredPets, user, fetchWithAuth, loadHealthRecords, expandedPetId]);

  const handleSubmitForm = useCallback(async (petId) => {
    setSubmitting(true);
    try {
      const errors = [];
      let hasData = false;
      const submittedItems = [];
      
      const petItem = filteredPets.find(item => {
        const itemPetId = item.pet?._id || item.pet?.name || '';
        const itemPetName = item.pet?.name || '';
        return itemPetId === petId || 
               itemPetId?.toString() === petId?.toString() ||
               itemPetName === petId ||
               itemPetName?.toLowerCase() === petId?.toString().toLowerCase();
      });
      
      if (!petItem) {
        toast.error('Pet not found. Please refresh the page.');
        setSubmitting(false);
        return;
      }
      
      let actualPetId = null;
      let petName = '';
      
      if (petItem?.healthRecord?.pet?._id) {
        actualPetId = petItem.healthRecord.pet._id;
        petName = petItem.healthRecord.pet.name || '';
      } else if (petItem?.healthRecord?.pet) {
        const petFromRecord = petItem.healthRecord.pet;
        if (typeof petFromRecord === 'string' && /^[0-9a-fA-F]{24}$/.test(petFromRecord)) {
          actualPetId = petFromRecord;
        }
      }
      
      if (!petName) {
        petName = petItem?.pet?.name || '';
      }
      
      if (!petName && petItem?.appointments?.[0]?.petName) {
        petName = petItem.appointments[0].petName;
      }
      
      if (!petName && petId && typeof petId === 'string' && !/^[0-9a-fA-F]{24}$/.test(petId)) {
        petName = petId;
      }
      
      let ownerId = null;
      
      if (petItem?.healthRecord?.owner?._id) {
        ownerId = petItem.healthRecord.owner._id;
      } else if (petItem?.healthRecord?.owner) {
        ownerId = typeof petItem.healthRecord.owner === 'string'
          ? petItem.healthRecord.owner
          : petItem.healthRecord.owner._id;
      }
      
      if (!ownerId && petItem?.owner?._id) {
        ownerId = petItem.owner._id;
      } else if (!ownerId && petItem?.owner) {
        ownerId = typeof petItem.owner === 'string' ? petItem.owner : petItem.owner._id;
      }
      
      if (!ownerId && petItem?.appointments?.[0]?.user?._id) {
        ownerId = petItem.appointments[0].user._id;
      } else if (!ownerId && petItem?.appointments?.[0]?.user) {
        ownerId = typeof petItem.appointments[0].user === 'string' 
          ? petItem.appointments[0].user 
          : petItem.appointments[0].user._id;
      }
      
      const hasHealthRecord = !!petItem?.healthRecord;
      const isValidPetId = actualPetId && 
                          /^[0-9a-fA-F]{24}$/.test(actualPetId.toString()) &&
                          hasHealthRecord;

      const requestBody = isValidPetId 
        ? { petId: actualPetId, vetId: user?.vetProfileId }
        : { petName: petName.trim(), ownerId: ownerId, vetId: user?.vetProfileId };
      
      if (isValidPetId) {
        if (!actualPetId) {
          toast.error('Pet ID is missing. Please refresh the page.');
          setSubmitting(false);
          return;
        }
      } else {
        if (!petName || !petName.trim()) {
          toast.error('Pet name is missing. Cannot create health record.');
          setSubmitting(false);
          return;
        }
        
        if (!ownerId) {
          toast.error('Owner information is missing. Cannot create health record. Please ensure the pet has an owner associated with it.');
          setSubmitting(false);
          return;
        }
      }

      // Handle chronic condition
      if (formData.chronicCondition && String(formData.chronicCondition).trim() !== '') {
        hasData = true;
        try {
          const condition = String(formData.chronicCondition).trim();
          await fetchWithAuth('/api/vet-portal/health-records/note', {
            method: 'POST',
            body: JSON.stringify({
              ...requestBody,
              note: '',
              chronicConditions: [condition]
            }),
          });
          submittedItems.push('Chronic Condition');
        } catch (err) {
          errors.push('Failed to add chronic condition: ' + err.message);
        }
      }

      // Handle vaccination
      let appointmentCreated = false;
      if ((formData.vaccinationName && formData.vaccinationName.trim()) || formData.nextDueDate) {
        hasData = true;
        try {
          const vaccinationName = (formData.vaccinationName && formData.vaccinationName.trim()) || undefined;
          const vaccinationDate = formData.vaccinationDate || undefined;
          await fetchWithAuth('/api/vet-portal/health-records/vaccination', {
            method: 'POST',
            body: JSON.stringify({
              ...requestBody,
              name: vaccinationName,
              date: vaccinationDate,
              nextDueDate: formData.nextDueDate || undefined,
              notes: ''
            }),
          });
          submittedItems.push('Vaccination');
          
          if (formData.nextDueDate) {
            appointmentCreated = true;
          }
        } catch (err) {
          errors.push('Failed to add vaccination: ' + err.message);
        }
      }

      // Handle weight
      if (formData.weight && String(formData.weight).trim() !== '' && !isNaN(parseFloat(formData.weight))) {
        hasData = true;
        try {
          const weightDate = formData.weightDate || new Date().toISOString().split('T')[0];
          const weightValue = parseFloat(formData.weight);
          await fetchWithAuth('/api/vet-portal/health-records/weight', {
            method: 'POST',
            body: JSON.stringify({
              ...requestBody,
              weight: weightValue,
              date: weightDate,
              notes: ''
            }),
          });
          submittedItems.push('Weight Record');
        } catch (err) {
          errors.push('Failed to add weight record: ' + err.message);
        }
      }

      // Handle allergy
      if (formData.allergen && String(formData.allergen).trim() !== '') {
        hasData = true;
        try {
          const allergen = String(formData.allergen).trim();
          const severity = formData.allergySeverity || 'mild';
          await fetchWithAuth('/api/vet-portal/health-records/note', {
            method: 'POST',
            body: JSON.stringify({
              ...requestBody,
              note: `Allergy added: ${allergen} (${severity})`,
              allergies: [{
                allergen: allergen,
                severity: severity,
                notes: ''
              }]
            }),
          });
          submittedItems.push('Allergy');
        } catch (err) {
          errors.push('Failed to add allergy: ' + err.message);
        }
      }

      if (!hasData) {
        toast.error('Please fill at least one field to submit');
        setSubmitting(false);
        return;
      }
      
      if (errors.length > 0) {
        toast.error(`Some records failed to save: ${errors.join(', ')}. Please try again.`, { autoClose: 6000 });
        setSubmitting(false);
        return;
      }

      if (submittedItems.length > 0) {
        let successMessage = `${submittedItems.join(', ')} ${submittedItems.length === 1 ? 'has' : 'have'} been saved successfully!`;
        if (appointmentCreated) {
          successMessage += ' Appointment scheduled for buyer.';
          toast.success(successMessage, { autoClose: 5000 });
        } else {
          toast.success(successMessage, { autoClose: 3000 });
        }
        setLastSubmitted({ petId, actualPetId, petName, timestamp: Date.now() });
      }

      setFormData({
        vaccinationName: '',
        vaccinationDate: '',
        nextDueDate: '',
        weight: '',
        weightDate: '',
        allergen: '',
        allergySeverity: 'mild',
        chronicCondition: ''
      });

      await loadHealthRecords();
      
      const timestamp = new Date().getTime();
      const freshData = await fetchWithAuth(`/api/vet-portal/health-records/${user.vetProfileId}?t=${timestamp}`);
      const freshRecord = freshData.find(r => {
        const rPetId = r.pet?._id || r.pet;
        const petNameMatch = (r.pet?.name || '').toLowerCase() === petName.toLowerCase();
        return rPetId === actualPetId || rPetId?.toString() === actualPetId?.toString() || 
               rPetId === petId || rPetId?.toString() === petId?.toString() || petNameMatch;
      });
      
      if (freshRecord) {
        setHealthRecords(prev => {
          const updated = [...prev];
          const index = updated.findIndex(r => {
            const rPetId = r.pet?._id || r.pet;
            return rPetId === actualPetId || rPetId?.toString() === actualPetId?.toString() ||
                   (r.pet?.name || '').toLowerCase() === petName.toLowerCase();
          });
          if (index !== -1) {
            updated[index] = freshRecord;
          } else {
            updated.push(freshRecord);
          }
          return updated;
        });
        
        if (expandedPetId === petId) {
          setSelectedRecord({ ...freshRecord });
        }
      }

      setTimeout(async () => {
        await loadHealthRecords();
        if (expandedPetId === petId && freshRecord) {
          setSelectedRecord({ ...freshRecord });
        }
      }, 500);
    } catch (err) {
      toast.error(err.message || 'Failed to submit health record');
    } finally {
      setSubmitting(false);
    }
  }, [filteredPets, formData, user, fetchWithAuth, loadHealthRecords, expandedPetId]);

  const handleExpandPet = useCallback((petId, currentRecord) => {
    setExpandedPetId(petId);
    setSelectedRecord(currentRecord);
    setShowAddForm(false);
  }, []);

  const handleCollapsePet = useCallback(() => {
    setExpandedPetId(null);
    setSelectedRecord(null);
    setShowAddForm(false);
  }, []);

  return {
    // State
    healthRecords,
    appointments,
    loading,
    selectedRecord,
    setSelectedRecord,
    expandedPetId,
    searchQuery,
    setSearchQuery,
    filterStatus,
    setFilterStatus,
    showAddForm,
    setShowAddForm,
    submitting,
    lastSubmitted,
    formData,
    setFormData,
    // Computed
    allPets,
    filteredPets,
    // Handlers
    loadHealthRecords,
    loadAppointments,
    handleDeletePet,
    handleSubmitForm,
    handleExpandPet,
    handleCollapsePet
  };
};

