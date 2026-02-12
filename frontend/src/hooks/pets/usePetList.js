import { useEffect, useState, useMemo, useCallback } from 'react';
import axios from 'axios';
import { useSocket } from '../../contexts/SocketContext';
import { toast } from 'react-toastify';
import { filterPets, getUniqueLocations, getUniqueSpecies } from '../../utils/pets/petHelpers';

const initialFormData = {
  name: '',
  species: '',
  customSpecies: '',
  breed: '',
  age: '',
  gender: 'Male',
  type: 'sale', // Always 'sale' for sellers
  price: '',
  description: '',
  vaccinationStatus: 'No',
  sellerAddress: '',
  sellerPhone: '',
  sellerEmail: '',
  images: []
};

export const usePetList = () => {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [filterSpecies, setFilterSpecies] = useState('');
  const [filterLocation, setFilterLocation] = useState('');
  const [showPreviousPets, setShowPreviousPets] = useState(false);
  const [previousPets, setPreviousPets] = useState([]);
  const [loadingPrevious, setLoadingPrevious] = useState(false);
  const [formData, setFormData] = useState(initialFormData);
  const [submitting, setSubmitting] = useState(false);

  const { socket } = useSocket();
  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('user')) || null;
    } catch {
      return null;
    }
  }, []);
  const token = useMemo(() => localStorage.getItem('token'), []);
  const isSeller = user?.role === 'seller';

  // Load pets
  useEffect(() => {
    const fetchPets = async () => {
      try {
        if (isSeller) {
          const petsRes = await axios.get('/api/pets/seller/my-pets', {
            headers: { Authorization: `Bearer ${token}` }
          });
          setPets(petsRes.data);
        } else {
          const petsRes = await axios.get('/api/pets');
          setPets(petsRes.data);
        }
      } catch (err) {
        setError(isSeller ? 'Failed to load your pets' : 'Failed to load pets');
      } finally {
        setLoading(false);
      }
    };
    fetchPets();
  }, [isSeller, token]);

  // Load previous/sold pets
  useEffect(() => {
    const fetchPreviousPets = async () => {
      if (!isSeller || !showPreviousPets) return;
      
      setLoadingPrevious(true);
      try {
        const petsRes = await axios.get('/api/pets/seller/sold-pets', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setPreviousPets(petsRes.data);
      } catch (err) {
        console.error('Failed to load previous pets:', err);
      } finally {
        setLoadingPrevious(false);
      }
    };
    fetchPreviousPets();
  }, [showPreviousPets, isSeller, token]);

  // Socket handlers
  useEffect(() => {
    if (!socket) return;

    const handlePetsUpdated = async () => {
      try {
        const res = await axios.get('/api/pets');
        setPets(res.data);
      } catch (e) {}
    };

    const handlePetCreated = (pet) => {
      if (isSeller) {
        if (pet.listedBy === user?.id || pet.listedBy?._id === user?.id) {
          const petWithImages = {
            ...pet,
            images: pet.images && Array.isArray(pet.images) ? pet.images : (pet.images ? [pet.images] : [])
          };
          setPets(prev => {
            const exists = prev.find(p => p._id === pet._id);
            if (exists) return prev;
            return [petWithImages, ...prev];
          });
        }
      } else {
        if (pet.type === 'sale') {
          const petWithImages = {
            ...pet,
            images: pet.images && Array.isArray(pet.images) ? pet.images : (pet.images ? [pet.images] : [])
          };
          setPets(prev => {
            const exists = prev.find(p => p._id === pet._id);
            if (exists) return prev;
            return [petWithImages, ...prev];
          });
        }
      }
    };

    const handlePetUpdated = (pet) => {
      if (isSeller) {
        if (pet.listedBy === user?.id || pet.listedBy?._id === user?.id) {
          setPets(prev => prev.map(p => p._id === pet._id ? pet : p));
        }
      } else {
        setPets(prev => prev.map(p => p._id === pet._id ? pet : p));
      }
    };

    const handlePetDeleted = ({ id }) => {
      setPets(prev => prev.filter(p => p._id !== id));
    };

    if (isSeller && user?.id) {
      socket.emit('join-room', `seller-${user.id}`);
    }

    socket.on('pets-updated', handlePetsUpdated);
    socket.on('pet-created', handlePetCreated);
    socket.on('pet-updated', handlePetUpdated);
    socket.on('pet-deleted', handlePetDeleted);

    return () => {
      if (isSeller && user?.id) {
        socket.emit('leave-room', `seller-${user.id}`);
      }
      socket.off('pets-updated', handlePetsUpdated);
      socket.off('pet-created', handlePetCreated);
      socket.off('pet-updated', handlePetUpdated);
      socket.off('pet-deleted', handlePetDeleted);
    };
  }, [socket, isSeller, user?.id]);

  // Computed values
  const uniqueLocations = useMemo(() => getUniqueLocations(pets), [pets]);
  const uniqueSpecies = useMemo(() => getUniqueSpecies(pets), [pets]);

  const filteredPets = useMemo(() => {
    return filterPets(
      pets,
      { search, species: filterSpecies, location: filterLocation },
      isSeller,
      user?.id,
      showPreviousPets,
      previousPets
    );
  }, [pets, search, filterSpecies, filterLocation, isSeller, user?.id, showPreviousPets, previousPets]);

  // Handlers
  const handleImageUpload = useCallback(async (files) => {
    try {
      const uploadedImages = [];
      for (const file of files) {
        const formData = new FormData();
        formData.append('image', file);
        const res = await axios.post('/api/upload', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: `Bearer ${token}`
          }
        });
        if (res.data.imageUrl) {
          uploadedImages.push(res.data.imageUrl);
        } else if (res.data.urls && Array.isArray(res.data.urls)) {
          uploadedImages.push(...res.data.urls);
        }
      }
      setFormData(prev => ({ ...prev, images: uploadedImages }));
    } catch (err) {
      toast.error('Failed to upload images');
    }
  }, [token]);

  const handleSubmit = useCallback(async (e) => {
    // Handle both event object and direct formData call
    if (e && typeof e.preventDefault === 'function') {
      e.preventDefault();
    }
    
    setSubmitting(true);
    try {
      // Use formData from state (not from parameter)
      // Type is always 'sale' for sellers
      const payload = {
        ...formData,
        type: 'sale', // Always 'sale' for sellers
        species: formData.species === 'Other' ? formData.customSpecies : formData.species,
        location: formData.sellerAddress,
        price: parseFloat(formData.price) // Always include price since type is always 'sale'
      };
      
      const res = await axios.post('/api/pets', payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setPets(prev => [res.data, ...prev]);
      setFormData(initialFormData);
      setShowAddForm(false);
      toast.success('Pet added successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add pet');
    } finally {
      setSubmitting(false);
    }
  }, [formData, token]);

  const handleClearFilters = useCallback(() => {
    setSearch('');
    setFilterSpecies('');
    setFilterLocation('');
  }, []);

  // Delete handler for seller's pets
  const handleDeletePet = useCallback(async (petId) => {
    if (!token) {
      toast.error('Authentication required');
      return;
    }
    
    if (!window.confirm('Delete this pet?')) {
      return;
    }
    
    try {
      await axios.delete(`/api/pets/${petId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Remove pet from state immediately
      setPets(prevPets => prevPets.filter(p => {
        const petIdStr = String(p._id);
        const deleteIdStr = String(petId);
        return petIdStr !== deleteIdStr;
      }));
      
      toast.success('Pet deleted successfully!');
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to delete pet';
      toast.error(errorMessage);
      
      // Re-fetch pets to ensure state is correct
      try {
        if (isSeller) {
          const petsRes = await axios.get('/api/pets/seller/my-pets', {
            headers: { Authorization: `Bearer ${token}` }
          });
          setPets(petsRes.data);
        } else {
          const petsRes = await axios.get('/api/pets');
          setPets(petsRes.data);
        }
      } catch (fetchErr) {
        console.error('Failed to re-fetch pets:', fetchErr);
      }
    }
  }, [token, isSeller]);

  return {
    // State
    pets,
    loading,
    error,
    search,
    setSearch,
    showAddForm,
    setShowAddForm,
    filterSpecies,
    setFilterSpecies,
    filterLocation,
    setFilterLocation,
    showPreviousPets,
    setShowPreviousPets,
    previousPets,
    loadingPrevious,
    formData,
    setFormData,
    submitting,
    // Computed
    uniqueLocations,
    uniqueSpecies,
    filteredPets,
    isSeller,
    user,
    // Handlers
    handleImageUpload,
    handleSubmit,
    handleClearFilters,
    handleDeletePet
  };
};

