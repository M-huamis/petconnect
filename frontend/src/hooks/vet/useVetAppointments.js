import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useSocket } from '../../contexts/SocketContext';
import { APPOINTMENT_FILTERS } from '../../utils/vet/appointmentConstants';

export const useVetAppointments = () => {
  const navigate = useNavigate();
  const { socket } = useSocket();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');
  const [updating, setUpdating] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [deleting, setDeleting] = useState(false);
  
  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('user')) || null;
    } catch {
      return null;
    }
  }, []);
  const token = useMemo(() => localStorage.getItem('token'), []);

  useEffect(() => {
    if (!user || !token) {
      toast.error('Please log in again to manage appointments.');
      navigate('/login');
    }
  }, [user, token, navigate]);

  const fetchAppointments = useCallback(async () => {
    if (!user?.vetProfileId || !token) {
      console.log('Missing vetProfileId or token:', { vetProfileId: user?.vetProfileId, token: !!token });
      return;
    }
    setLoading(true);
    try {
      console.log('Fetching appointments for vet:', user.vetProfileId);
      const res = await fetch(`/api/appointments/vet/${user.vetProfileId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || `Failed to load appointments: ${res.status}`);
      }
      const data = await res.json();
      console.log('Loaded appointments:', Array.isArray(data) ? data.length : 0);
      const appointmentsData = Array.isArray(data) ? data : [];
      const sorted = appointmentsData.sort((a, b) => {
        const dateA = new Date(a.createdAt || a.updatedAt || 0);
        const dateB = new Date(b.createdAt || b.updatedAt || 0);
        return dateB - dateA;
      });
      setAppointments(sorted);
      setLastUpdated(new Date());
    } catch (err) {
      console.error('Error fetching appointments:', err);
      toast.error(err.message || 'Could not fetch appointments.');
      setAppointments([]);
    } finally {
      setLoading(false);
    }
  }, [user, token]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  useEffect(() => {
    if (!socket || !user?.vetProfileId) return;
    const refresh = () => fetchAppointments();
    socket.emit('join-room', `vet-${user.vetProfileId}`);
    socket.on('appointments-updated', refresh);
    socket.on('appointment-status-updated', refresh);
    socket.on('appointment-status-changed', refresh);
    socket.on('appointment-cancelled', refresh);
    socket.on('appointment-deleted', refresh);
    socket.on('new-appointment', refresh);
    return () => {
      socket.emit('leave-room', `vet-${user.vetProfileId}`);
      socket.off('appointments-updated', refresh);
      socket.off('appointment-status-updated', refresh);
      socket.off('appointment-status-changed', refresh);
      socket.off('appointment-cancelled', refresh);
      socket.off('appointment-deleted', refresh);
      socket.off('new-appointment', refresh);
    };
  }, [socket, user, fetchAppointments]);

  const secureFetch = useCallback(async (url, options = {}) => {
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    };
    const response = await fetch(url, { ...options, headers });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.message || 'Request failed');
    }
    return response.json().catch(() => ({}));
  }, [token]);

  const handleStatusChange = async (appointmentId, status) => {
    try {
      setUpdating(true);
      await secureFetch('/api/appointments/status', {
        method: 'PUT',
        body: JSON.stringify({ appointmentId, status }),
      });
      toast.success(`Appointment status updated to ${status}`);
      fetchAppointments();
    } catch (err) {
      toast.error(err.message || 'Failed to update appointment');
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteAppointment = async (appointmentId) => {
    if (!window.confirm('Delete this appointment? This action cannot be undone.')) {
      return;
    }
    
    setDeleting(true);
    try {
      const res = await fetch(`/api/appointments/${appointmentId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || `Failed to delete appointment (${res.status})`);
      }

      toast.success('Appointment deleted successfully');
      fetchAppointments();
    } catch (err) {
      toast.error(err.message || 'Failed to delete appointment');
    } finally {
      setDeleting(false);
    }
  };

  const filteredAppointments = useMemo(() => {
    const filter = APPOINTMENT_FILTERS.find(f => f.key === activeFilter) || APPOINTMENT_FILTERS[0];
    const filtered = appointments.filter(appt => filter.match(appt.status));
    return filtered.sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt) : new Date(a.date);
      const dateB = b.createdAt ? new Date(b.createdAt) : new Date(b.date);
      return dateB - dateA;
    });
  }, [appointments, activeFilter]);

  const activeCounts = useMemo(() => {
    const counts = {};
    APPOINTMENT_FILTERS.forEach(filter => {
      counts[filter.key] = appointments.filter(appt => filter.match(appt.status)).length;
    });
    return counts;
  }, [appointments]);

  const handleDeleteAll = async () => {
    if (filteredAppointments.length === 0) {
      toast.info('No appointments to delete');
      return;
    }

    const confirmMessage = `Are you sure you want to delete all ${filteredAppointments.length} appointment(s)? This action cannot be undone.`;
    if (!window.confirm(confirmMessage)) {
      return;
    }

    setDeleting(true);
    try {
      const deletePromises = filteredAppointments.map(appointment =>
        fetch(`/api/appointments/${appointment._id}`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          }
        })
      );

      const results = await Promise.allSettled(deletePromises);
      const successful = results.filter(r => r.status === 'fulfilled' && r.value.ok).length;
      const failed = results.length - successful;

      if (successful > 0) {
        toast.success(`Successfully deleted ${successful} appointment(s)`);
      }
      if (failed > 0) {
        toast.error(`Failed to delete ${failed} appointment(s)`);
      }

      fetchAppointments();
    } catch (err) {
      toast.error(err.message || 'Failed to delete appointments');
    } finally {
      setDeleting(false);
    }
  };

  return {
    appointments,
    loading,
    activeFilter,
    setActiveFilter,
    updating,
    lastUpdated,
    deleting,
    filteredAppointments,
    activeCounts,
    handleStatusChange,
    handleDeleteAppointment,
    handleDeleteAll,
    fetchAppointments
  };
};


