import { useState, useEffect, useCallback } from 'react';
import { useSocket } from '../contexts/SocketContext';
import { toast } from 'react-toastify';

export const useRealtimePets = () => {
  const { socket } = useSocket();
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPets = useCallback(async (retryCount = 0, abortSignal = null) => {
    // Check if component is still mounted
    if (abortSignal?.aborted) return;
    
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('/api/pets', { signal: abortSignal });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to fetch pets');
      }
      const data = await response.json();
      if (!abortSignal?.aborted) {
        setPets(data);
        setError(null);
      }
    } catch (err) {
      if (abortSignal?.aborted) return; // Don't handle errors if aborted
      
      if (import.meta.env.DEV) {
        console.error('Error fetching pets:', err);
      }
      setError(err.message);
      // Retry up to 3 times with exponential backoff
      if (retryCount < 3 && !abortSignal?.aborted) {
        const delay = Math.pow(2, retryCount) * 1000;
        const timeoutId = setTimeout(() => {
          if (!abortSignal?.aborted) {
            fetchPets(retryCount + 1, abortSignal);
          }
        }, delay);
        // Store timeout ID for cleanup (returned from fetchPets caller)
        return timeoutId;
      } else if (retryCount >= 3) {
        toast.error('Unable to load pets. Please try again later.');
      }
    } finally {
      if (!abortSignal?.aborted) {
        setLoading(false);
      }
    }
    return null;
  }, []);

  useEffect(() => {
    const abortController = new AbortController();
    let retryTimeoutId = null;
    
    const doFetch = async () => {
      retryTimeoutId = await fetchPets(0, abortController.signal);
    };
    
    doFetch();
    
    return () => {
      abortController.abort();
      if (retryTimeoutId) {
        clearTimeout(retryTimeoutId);
      }
    };
  }, [fetchPets]);

  useEffect(() => {
    if (!socket) return;

    // Listen for real-time updates
    const handlePetCreated = (newPet) => {
      setPets(prev => [newPet, ...prev]);
      toast.success('New pet listing added!');
    };

    const handlePetUpdated = (updatedPet) => {
      setPets(prev => prev.map(pet => 
        pet._id === updatedPet._id ? updatedPet : pet
      ));
    };

    const handlePetDeleted = ({ id }) => {
      setPets(prev => prev.filter(pet => pet._id !== id));
    };

    const handlePetsUpdated = () => {
      // Refetch all pets when there's a general update
      fetchPets();
    };

    socket.on('pet-created', handlePetCreated);
    socket.on('pet-updated', handlePetUpdated);
    socket.on('pet-deleted', handlePetDeleted);
    socket.on('pets-updated', handlePetsUpdated);

    // Cleanup
    return () => {
      socket.off('pet-created', handlePetCreated);
      socket.off('pet-updated', handlePetUpdated);
      socket.off('pet-deleted', handlePetDeleted);
      socket.off('pets-updated', handlePetsUpdated);
    };
  }, [socket, fetchPets]);

  const refetch = useCallback(() => {
    fetchPets();
  }, [fetchPets]);

  return { pets, loading, error, setPets, refetch };
};