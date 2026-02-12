import { useEffect, useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import axios from 'axios';
import { useAdoptionPets } from '../useAdoptionPets';
import { useSocket } from '../../contexts/SocketContext';

export const useAdoption = () => {
  const navigate = useNavigate();
  const { pets: allPets, loading, error, refetch } = useAdoptionPets();
  const { socket } = useSocket();
  const [search, setSearch] = useState('');
  const [filterSpecies, setFilterSpecies] = useState('');
  const [filterLocation, setFilterLocation] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  
  const user = useMemo(() => JSON.parse(localStorage.getItem('user')) || null, []);
  const token = useMemo(() => localStorage.getItem('token'), []);
  const isSeller = user?.role === 'seller';
  const userId = user?._id || user?.id;

  const pets = useMemo(() => {
    if (!isSeller || !userId) return allPets;
    return allPets.filter(pet => {
      const listedById = pet.listedBy?._id || pet.listedBy;
      return String(listedById) === String(userId);
    });
  }, [allPets, isSeller, userId]);

  const [formData, setFormData] = useState({
    name: '',
    species: '',
    customSpecies: '',
    breed: '',
    age: '',
    gender: 'Male',
    type: 'adoption',
    description: '',
    vaccinationStatus: 'No',
    sellerAddress: '',
    sellerPhone: '',
    sellerEmail: '',
    images: []
  });

  useEffect(() => {
    refetch();
  }, [refetch]);

  useEffect(() => {
    if (!socket) return;
    
    const handlePetCreated = (pet) => {
      if (pet.type === 'adoption') {
        refetch();
      }
    };

    const handlePetUpdated = (pet) => {
      if (pet.type === 'adoption') {
        refetch();
      }
    };

    const handlePetDeleted = ({ id }) => {
      refetch();
    };

    socket.on('pet-created', handlePetCreated);
    socket.on('pet-updated', handlePetUpdated);
    socket.on('pet-deleted', handlePetDeleted);

    return () => {
      socket.off('pet-created', handlePetCreated);
      socket.off('pet-updated', handlePetUpdated);
      socket.off('pet-deleted', handlePetDeleted);
    };
  }, [socket, refetch]);

  const uniqueLocations = useMemo(() => {
    const locations = pets
      .map(pet => pet.location)
      .filter(loc => loc && loc.trim() !== '')
      .map(loc => loc.trim());
    return [...new Set(locations)].sort();
  }, [pets]);

  const uniqueSpecies = useMemo(() => {
    const species = pets
      .map(pet => pet.species)
      .filter(sp => sp && sp.trim() !== '')
      .map(sp => sp.trim());
    return [...new Set(species)].sort();
  }, [pets]);

  const availablePets = useMemo(() => {
    let filtered = pets.filter(pet => {
      const status = pet.status?.toLowerCase() || '';
      return status !== 'adopted';
    });

    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(pet => {
        return (
          (pet.name || '').toLowerCase().includes(q) || 
          (pet.breed || '').toLowerCase().includes(q) ||
          (pet.species || '').toLowerCase().includes(q)
        );
      });
    }

    if (filterSpecies) {
      filtered = filtered.filter(pet => {
        const petSpecies = (pet.species || '').toLowerCase().trim();
        return petSpecies === filterSpecies.toLowerCase().trim();
      });
    }

    if (filterLocation) {
      filtered = filtered.filter(pet => {
        const petLocation = (pet.location || '').toLowerCase().trim();
        return petLocation.includes(filterLocation.toLowerCase().trim());
      });
    }

    if (!isSeller) {
      filtered = filtered.filter(pet => {
        const listedById = pet.listedBy?._id || pet.listedBy;
        return !(listedById && userId && String(listedById) === String(userId));
      });
    }

    return filtered;
  }, [pets, search, filterSpecies, filterLocation, isSeller, userId]);

  const handleImageUpload = useCallback(async (event) => {
    const files = Array.from(event.target.files);
    if (files.length === 0) return;

    const formDataObj = new FormData();
    files.forEach(file => {
      formDataObj.append('images', file);
    });

    try {
      const res = await axios.post('/api/upload', formDataObj, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = res.data || {};
      let newUrls = [];
      if (Array.isArray(data.urls)) {
        newUrls = data.urls;
      } else if (data.imageUrl) {
        newUrls = [data.imageUrl];
      } else if (data.url) {
        newUrls = [data.url];
      }

      if (newUrls.length > 0) {
        setFormData(prev => ({
          ...prev,
          images: [...prev.images, ...newUrls]
        }));
        toast.success('Images uploaded successfully!');
      }
    } catch (err) {
      console.error('Image upload failed:', err?.response?.data || err.message);
      toast.error(`Failed to upload images: ${err?.response?.data?.error || err.message}`);
    }
  }, [token]);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    
    if (!token) {
      toast.error('Please login to add pet for adoption');
      navigate('/login');
      return;
    }

    setSaving(true);

    try {
      const submissionData = {
        ...formData,
        species: formData.species === 'Other' ? formData.customSpecies : formData.species,
        contact: formData.sellerPhone || formData.sellerEmail || formData.sellerAddress || '',
        location: formData.sellerAddress || ''
      };

      delete submissionData.customSpecies;
      delete submissionData.sellerAddress;
      delete submissionData.sellerPhone;
      delete submissionData.sellerEmail;

      await axios.post('/api/pets', submissionData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      toast.success('Pet added for adoption successfully!');
      setFormData({
        name: '',
        species: '',
        customSpecies: '',
        breed: '',
        age: '',
        gender: 'Male',
        type: 'adoption',
        description: '',
        vaccinationStatus: 'No',
        sellerAddress: '',
        sellerPhone: '',
        sellerEmail: '',
        images: []
      });
      setShowAddForm(false);
      refetch();
    } catch (err) {
      console.error('Form submission error:', err);
      const errorMessage = err.response?.data?.message || err.response?.data?.error || 'Failed to submit entry.';
      toast.error(errorMessage);
    } finally {
      setSaving(false);
    }
  }, [token, formData, navigate, refetch]);

  const handleDeletePet = useCallback(async (petId) => {
    if (!window.confirm('Are you sure you want to delete this pet?')) return;
    
    setDeleting(petId);
    try {
      await axios.delete(`/api/pets/${petId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Pet deleted successfully');
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete pet');
    } finally {
      setDeleting(null);
    }
  }, [token, refetch]);

  const resetForm = useCallback(() => {
    setFormData({
      name: '',
      species: '',
      customSpecies: '',
      breed: '',
      age: '',
      gender: 'Male',
      type: 'adoption',
      description: '',
      vaccinationStatus: 'No',
      sellerAddress: '',
      sellerPhone: '',
      sellerEmail: '',
      images: []
    });
    setShowAddForm(false);
  }, []);

  const openAddForm = useCallback(() => {
    resetForm();
    setShowAddForm(true);
  }, [resetForm]);

  return {
    pets,
    loading,
    error,
    search,
    setSearch,
    filterSpecies,
    setFilterSpecies,
    filterLocation,
    setFilterLocation,
    showAddForm,
    setShowAddForm,
    formData,
    setFormData,
    saving,
    deleting,
    isSeller,
    userId,
    uniqueLocations,
    uniqueSpecies,
    availablePets,
    handleImageUpload,
    handleSubmit,
    handleDeletePet,
    resetForm,
    openAddForm,
    refetch
  };
};


