import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useSocket } from '../../contexts/SocketContext';

export const useVetDashboard = () => {
  const navigate = useNavigate();
  const { socket } = useSocket();
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [filters, setFilters] = useState({ status: 'all', petType: 'all', search: '', dateRange: 'all' });
  const [appointmentsLoading, setAppointmentsLoading] = useState(false);

  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('user')) || null;
    } catch {
      return null;
    }
  }, []);

  const token = useMemo(() => localStorage.getItem('token'), []);

  const vetId = useMemo(() => overview?.vet?.id || user?.vetProfileId || null, [overview, user]);

  const fetchWithAuth = useCallback(async (url, options = {}) => {
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    };
    const response = await fetch(url, { ...options, headers });
    if (response.status === 401) {
      toast.error('Session expired. Please log in again.');
      navigate('/login');
      return null;
    }
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.message || 'Request failed');
    }
    return response.json();
  }, [token, navigate]);

  const loadOverview = useCallback(async () => {
    if (!token) return;
    try {
      const data = await fetchWithAuth('/api/vet-portal/overview');
      if (data) {
        setOverview(data);
      }
    } catch (err) {
      console.error('Failed to load overview:', err);
      toast.error('Failed to load dashboard data');
    }
  }, [token, fetchWithAuth]);

  const loadAppointments = useCallback(async () => {
    if (!token || !user?.vetProfileId) return;
    try {
      setAppointmentsLoading(true);
      const data = await fetchWithAuth(`/api/appointments/vet/${user.vetProfileId}`);
      if (data) {
        setAppointments(data);
      }
    } catch (err) {
      console.error('Failed to load appointments:', err);
      toast.error('Failed to load appointments');
    } finally {
      setAppointmentsLoading(false);
    }
  }, [token, user?.vetProfileId, fetchWithAuth]);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await Promise.all([loadOverview(), loadAppointments()]);
      setLoading(false);
    };
    init();
  }, [loadOverview, loadAppointments]);

  useEffect(() => {
    if (!socket) return;
    const handleAppointmentUpdate = () => {
      loadAppointments();
      loadOverview();
    };
    socket.on('appointment-updated', handleAppointmentUpdate);
    socket.on('appointment-created', handleAppointmentUpdate);
    return () => {
      socket.off('appointment-updated', handleAppointmentUpdate);
      socket.off('appointment-created', handleAppointmentUpdate);
    };
  }, [socket, loadAppointments, loadOverview]);

  const handleFilterChange = useCallback((newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  const handleAppointmentAction = useCallback(async (appointmentId, newStatus) => {
    try {
      await fetchWithAuth(`/api/appointments/${appointmentId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      toast.success('Appointment status updated');
      await loadAppointments();
      await loadOverview();
    } catch (err) {
      toast.error(err.message || 'Failed to update appointment');
    }
  }, [fetchWithAuth, loadAppointments, loadOverview]);

  const handleReschedule = useCallback(async (appointmentId, newDate) => {
    try {
      await fetchWithAuth(`/api/appointments/${appointmentId}/reschedule`, {
        method: 'PATCH',
        body: JSON.stringify({ date: newDate }),
      });
      toast.success('Appointment rescheduled');
      await loadAppointments();
      await loadOverview();
    } catch (err) {
      toast.error(err.message || 'Failed to reschedule appointment');
    }
  }, [fetchWithAuth, loadAppointments, loadOverview]);

  const handleDeleteAppointment = useCallback(async (appointmentId) => {
    if (!window.confirm('Are you sure you want to delete this appointment?')) return;
    try {
      await fetchWithAuth(`/api/appointments/${appointmentId}`, {
        method: 'DELETE',
      });
      toast.success('Appointment deleted');
      await loadAppointments();
      await loadOverview();
    } catch (err) {
      toast.error(err.message || 'Failed to delete appointment');
    }
  }, [fetchWithAuth, loadAppointments, loadOverview]);

  const handleProfileUpdate = useCallback(async (formData, imageFile) => {
    if (!user?.vetProfileId) return;
    try {
      if (imageFile) {
        const formDataToSend = new FormData();
        formDataToSend.append('profilePhoto', imageFile);
        Object.entries(formData).forEach(([key, value]) => {
          if (Array.isArray(value)) {
            value.forEach(item => formDataToSend.append(`${key}[]`, item));
          } else if (value !== undefined && value !== null) {
            formDataToSend.append(key, value);
          }
        });
        await fetch(`/api/vets/${user.vetProfileId}`, {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formDataToSend,
        });
      } else {
        await fetchWithAuth(`/api/vets/${user.vetProfileId}`, {
        method: 'PUT',
        body: JSON.stringify(formData),
      });
      }
      toast.success('Profile updated successfully');
      await loadOverview();
    } catch (err) {
      toast.error(err.message || 'Failed to update profile');
      throw err;
    }
  }, [fetchWithAuth, loadOverview, user?.vetProfileId, token]);

  return {
    loading,
    overview,
    appointments,
    filters,
    appointmentsLoading,
    handleFilterChange,
    handleAppointmentAction,
    handleReschedule,
    handleDeleteAppointment,
    handleProfileUpdate,
    loadOverview,
    loadAppointments
  };
};


