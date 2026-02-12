import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';

export const useAdoptionPets = () => {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPets = useCallback(async (retryCount = 0) => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('/api/pets');
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to fetch pets');
      }
      const data = await response.json();
      // Filter only adoption pets
      const adoptionPets = data.filter(pet => pet.type === 'adoption');
      setPets(adoptionPets);
    } catch (error) {
      console.error('Error fetching pets:', error);
      setError(error.message);
      
      // Retry up to 3 times with exponential backoff
      if (retryCount < 3) {
        const delay = Math.pow(2, retryCount) * 1000;
        setTimeout(() => fetchPets(retryCount + 1), delay);
      } else {
        toast.error('Failed to load pets. Please try again later.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const addPet = async (petData) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Not authenticated');
      }

      // Ensure the pet is marked for adoption
      const adoptionPetData = {
        ...petData,
        type: 'adoption',
        status: 'Available',
        adoptionStatus: 'Available'
      };

      const response = await fetch('/api/pets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(adoptionPetData)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to add pet');
      }

      const newPet = await response.json();
      setPets(prev => [newPet, ...prev]);
      toast.success('Pet added successfully!');
      return newPet;
    } catch (error) {
      toast.error(error.message);
      throw error;
    }
  };

  const requestAdoption = async (petId) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        window.location.href = '/login';
        return;
      }

      const response = await fetch(`/api/pets/${petId}/adopt`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to request adoption');
      }

      const result = await response.json();
      setPets(prev => prev.map(pet => 
        pet._id === petId ? { ...pet, status: 'Pending', adoptionStatus: 'Pending' } : pet
      ));
      toast.success('Adoption request submitted successfully!');
      return result;
    } catch (error) {
      toast.error(error.message);
      throw error;
    }
  };

  useEffect(() => {
    fetchPets();
  }, [fetchPets]);

  return {
    pets,
    loading,
    error,
    refetch: fetchPets,
    addPet,
    requestAdoption
  };
};