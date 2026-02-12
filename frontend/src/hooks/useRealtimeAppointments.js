import { useState, useEffect } from 'react';
import { useSocket } from '../contexts/SocketContext';

export const useRealtimeAppointments = (vetId) => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { socket } = useSocket();

  const fetchAppointments = async () => {
    if (!vetId) return;
    
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/appointments/vet/${vetId}`);
      if (response.ok) {
        const data = await response.json();
        setAppointments(data);
      } else {
        setError('Failed to load appointments');
      }
    } catch (error) {
      console.error('Error fetching appointments:', error);
      setError('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log('useRealtimeAppointments: vetId =', vetId);
    fetchAppointments();

    if (socket && vetId) {
      console.log('Joining vet room:', `vet-${vetId}`);
      // Join vet-specific room
      socket.emit('join-room', `vet-${vetId}`);
      
      // Listen for new appointments
      socket.on('new-appointment', (newAppointment) => {
        console.log('New appointment received:', newAppointment);
        setAppointments(prev => [newAppointment, ...prev]);
      });

      // Listen for general appointment updates
      socket.on('appointments-updated', () => {
        console.log('Appointments updated, refreshing...');
        fetchAppointments();
      });

      // Listen for appointment status updates
      socket.on('appointment-updated', (updatedAppointment) => {
        setAppointments(prev => 
          prev.map(appointment => 
            appointment._id === updatedAppointment._id ? updatedAppointment : appointment
          )
        );
      });
    }

    return () => {
      if (socket) {
        socket.off('new-appointment');
        socket.off('appointments-updated');
        socket.off('appointment-updated');
        if (vetId) {
          socket.emit('leave-room', `vet-${vetId}`);
        }
      }
    };
  }, [socket, vetId]);

  return { appointments, loading, error, refetch: fetchAppointments };
};
