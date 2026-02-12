import { useState, useEffect } from 'react';
import { useSocket } from '../contexts/SocketContext';

export const useRealtimeVets = () => {
  const [vets, setVets] = useState([]);
  const [loading, setLoading] = useState(true);
  const { socket } = useSocket();

  const fetchVets = async () => {
    try {
      const response = await fetch('/api/vets');
      if (response.ok) {
        const data = await response.json();
        setVets(data);
      }
    } catch (error) {
      console.error('Error fetching vets:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVets();

    if (socket) {
      // Listen for real-time updates
      socket.on('vet-registered', (newVet) => {
        setVets(prev => [newVet, ...prev]);
        console.log('New vet registered:', newVet);
      });

      socket.on('vets-updated', () => {
        // Refresh the entire list when general update is triggered
        fetchVets();
      });

      socket.on('vet-rating-updated', (data) => {
        // Update specific vet's rating without full refresh
        setVets(prev => prev.map(vet => 
          vet._id === data.vetId 
            ? { ...vet, stats: { ...vet.stats, averageRating: data.averageRating, reviewCount: data.reviewCount } }
            : vet
        ));
      });
    }

    return () => {
      if (socket) {
        socket.off('vet-registered');
        socket.off('vets-updated');
        socket.off('vet-rating-updated');
      }
    };
  }, [socket]);

  return { vets, loading, refetch: fetchVets };
};
