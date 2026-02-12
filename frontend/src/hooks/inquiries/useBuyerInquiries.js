import { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSocket } from '../../contexts/SocketContext';
import { toast } from 'react-toastify';
import { filters } from '../../utils/inquiries/inquiryConstants';

export const useBuyerInquiries = () => {
  const { socket } = useSocket();
  const location = useLocation();
  const navigate = useNavigate();
  
  // State
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [lastUpdated, setLastUpdated] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [viewMode, setViewMode] = useState('inquiries');
  const [appointments, setAppointments] = useState([]);
  const [orders, setOrders] = useState([]);
  const [upcomingLoading, setUpcomingLoading] = useState(false);
  const [upcomingError, setUpcomingError] = useState('');
  const [upcomingFilter, setUpcomingFilter] = useState('all');
  const [actionState, setActionState] = useState({ type: null, id: null });
  const [upcomingLoaded, setUpcomingLoaded] = useState(false);
  const [unratedAppointmentsCount, setUnratedAppointmentsCount] = useState(0);
  const [completedAppointmentsForRating, setCompletedAppointmentsForRating] = useState([]);

  // Set view mode from URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const view = params.get('view');
    setViewMode(view === 'upcoming' ? 'upcoming' : 'inquiries');
  }, [location.search]);

  // Fetch inquiries
  const fetchInquiries = useCallback(async () => {
    const user = JSON.parse(localStorage.getItem('user'));
    const token = localStorage.getItem('token');

    if (!user || user.role !== 'buyer' || !token) {
      setError('You need to be logged in as a buyer to view inquiries.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/pet-inquiries/my-inquiries', {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) {
        if (res.status === 401) throw new Error('Session expired. Please log in again.');
        throw new Error('Failed to load inquiries.');
      }

      const data = await res.json();
      setInquiries(Array.isArray(data) ? data : []);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message || 'Failed to load inquiries. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInquiries();
  }, [fetchInquiries]);

  // Load upcoming activities
  const loadUpcoming = useCallback(async () => {
    const user = JSON.parse(localStorage.getItem('user'));
    const token = localStorage.getItem('token');

    if (!user || user.role !== 'buyer' || !token) {
      setUpcomingError('Please log in with a buyer account to view upcoming activity.');
      setAppointments([]);
      setOrders([]);
      return;
    }

    setUpcomingLoading(true);
    setUpcomingError('');

    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [apRes, ordRes] = await Promise.all([
        fetch(`/api/appointments/user/${user.id}`, { headers }),
        fetch('/api/orders/mine', { headers })
      ]);

      if (!apRes.ok) throw new Error('Failed to load appointments.');
      if (!ordRes.ok) throw new Error('Failed to load orders.');

      const apData = await apRes.json();
      const ordData = await ordRes.json();

      setAppointments(Array.isArray(apData) ? apData : []);
      setOrders(Array.isArray(ordData) ? ordData : []);
      setUpcomingLoaded(true);
    } catch (err) {
      setUpcomingError(err.message || 'Failed to load upcoming activity.');
    } finally {
      setUpcomingLoading(false);
    }
  }, []);

  useEffect(() => {
    if (viewMode === 'inquiries' && !upcomingLoaded) {
      loadUpcoming();
    }
  }, [viewMode, upcomingLoaded, loadUpcoming]);

  // Socket handlers - use refs to avoid stale closures and prevent excessive re-renders
  const fetchInquiriesRef = useRef(fetchInquiries);
  const loadUpcomingRef = useRef(loadUpcoming);
  const upcomingLoadedRef = useRef(upcomingLoaded);
  const viewModeRef = useRef(viewMode);
  
  useEffect(() => {
    fetchInquiriesRef.current = fetchInquiries;
    loadUpcomingRef.current = loadUpcoming;
    upcomingLoadedRef.current = upcomingLoaded;
    viewModeRef.current = viewMode;
  }, [fetchInquiries, loadUpcoming, upcomingLoaded, viewMode]);

  useEffect(() => {
    if (!socket) return;

    // Debounce function to prevent excessive API calls
    let fetchTimeout = null;
    let loadUpcomingTimeout = null;
    
    const debouncedFetchInquiries = () => {
      if (fetchTimeout) clearTimeout(fetchTimeout);
      fetchTimeout = setTimeout(() => {
        fetchInquiriesRef.current();
      }, 300); // 300ms debounce
    };
    
    const debouncedLoadUpcoming = () => {
      if (loadUpcomingTimeout) clearTimeout(loadUpcomingTimeout);
      loadUpcomingTimeout = setTimeout(() => {
        if (upcomingLoadedRef.current || viewModeRef.current === 'inquiries') {
          loadUpcomingRef.current();
        }
      }, 300); // 300ms debounce
    };

    const handleNotification = (notification) => {
      if (notification?.type === 'inquiry_update' || notification?.type === 'appointment') {
        debouncedFetchInquiries();
        debouncedLoadUpcoming();
      }
    };

    const handleAppointmentUpdate = () => {
      debouncedFetchInquiries();
      debouncedLoadUpcoming();
    };

    const handleInquiryUpdate = (data) => {
      if (data?.type === 'appointment') {
        debouncedFetchInquiries();
        debouncedLoadUpcoming();
      }
    };

    const handleAppointmentDeleted = () => {
      debouncedLoadUpcoming();
    };

    const handleInquiryDeleted = (data) => {
      if (data?.inquiryId) {
        setInquiries(prev => prev.filter(inq => inq._id !== data.inquiryId));
        setLastUpdated(new Date());
      } else {
        debouncedFetchInquiries();
      }
    };

    const handleNewAppointment = (data) => {
      if (data?.appointment) {
        debouncedFetchInquiries();
        debouncedLoadUpcoming();
        toast.info(`New appointment scheduled: ${data.appointment.petName || 'Pet'} on ${new Date(data.appointment.date).toLocaleDateString()}`);
      }
    };

    socket.on('new-notification', handleNotification);
    socket.on('appointments-updated', handleAppointmentUpdate);
    socket.on('appointment-status-updated', handleAppointmentUpdate);
    socket.on('appointment-confirmed', handleAppointmentUpdate);
    socket.on('appointment-deleted', handleAppointmentDeleted);
    socket.on('inquiry-deleted', handleInquiryDeleted);
    socket.on('inquiries-updated', debouncedFetchInquiries);
    socket.on('inquiry_update', handleInquiryUpdate);
    socket.on('inquiry-status-updated', handleInquiryUpdate);
    socket.on('new-appointment', handleNewAppointment);
    socket.on('appointment-request-sent', handleAppointmentUpdate);
    
    return () => {
      if (fetchTimeout) clearTimeout(fetchTimeout);
      if (loadUpcomingTimeout) clearTimeout(loadUpcomingTimeout);
      socket.off('new-notification', handleNotification);
      socket.off('appointments-updated', handleAppointmentUpdate);
      socket.off('appointment-status-updated', handleAppointmentUpdate);
      socket.off('appointment-confirmed', handleAppointmentUpdate);
      socket.off('appointment-deleted', handleAppointmentDeleted);
      socket.off('inquiry-deleted', handleInquiryDeleted);
      socket.off('inquiries-updated', debouncedFetchInquiries);
      socket.off('inquiry_update', handleInquiryUpdate);
      socket.off('inquiry-status-updated', handleInquiryUpdate);
      socket.off('new-appointment', handleNewAppointment);
      socket.off('appointment-request-sent', handleAppointmentUpdate);
    };
  }, [socket]);

  useEffect(() => {
    if (viewMode === 'upcoming' && !upcomingLoaded && !upcomingLoading) {
      loadUpcoming();
    }
  }, [viewMode, upcomingLoaded, upcomingLoading, loadUpcoming]);

  // Check unrated appointments
  useEffect(() => {
    const checkUnratedAppointments = async () => {
      const completedApps = appointments.filter(app => app.status === 'completed');
      const unrated = [];
      const token = localStorage.getItem('token');
      
      for (const app of completedApps) {
        try {
          const vetId = app.vet?._id || app.vet;
          if (vetId) {
            const reviewsRes = await fetch(`/api/vets/${vetId}/reviews`, {
              headers: { Authorization: `Bearer ${token}` }
            });
            if (reviewsRes.ok) {
              const reviews = await reviewsRes.json();
              const hasReview = Array.isArray(reviews) && reviews.some(
                r => r.appointment?._id === app._id || r.appointment === app._id
              );
              if (!hasReview) {
                unrated.push(app);
              }
            }
          }
        } catch (err) {
          unrated.push(app);
        }
      }
      setCompletedAppointmentsForRating(unrated);
      setUnratedAppointmentsCount(unrated.length);
    };
    
    if (appointments.length > 0) {
      checkUnratedAppointments();
    }
  }, [appointments]);

  // Computed values
  const appointmentInquiries = useMemo(() => {
    return appointments.map(appointment => ({
      _id: appointment._id,
      orderType: 'appointment',
      status: appointment.status || 'pending',
      petName: appointment.petName,
      vet: appointment.vet,
      date: appointment.date,
      contact: appointment.contact,
      notes: appointment.notes,
      fee: appointment.fee,
      createdAt: appointment.createdAt,
      updatedAt: appointment.updatedAt,
      isAppointment: true
    }));
  }, [appointments]);

  const allItems = useMemo(() => {
    const combined = [...inquiries, ...appointmentInquiries];
    return combined.sort((a, b) => {
      const dateA = new Date(a.createdAt || a.updatedAt || 0);
      const dateB = new Date(b.createdAt || b.updatedAt || 0);
      return dateB - dateA;
    });
  }, [inquiries, appointmentInquiries]);

  const filteredInquiries = useMemo(() => {
    const filter = filters.find(f => f.key === activeFilter) || filters[0];
    return allItems.filter(item => filter.match(item.status));
  }, [allItems, activeFilter]);

  const activeCounts = useMemo(() => ({
    all: allItems.length,
    completed: allItems.filter(i => i.status?.toLowerCase() === 'completed').length,
    cancelled: allItems.filter(i => i.status?.toLowerCase() === 'cancelled').length
  }), [allItems]);

  const pendingActivitiesCount = useMemo(() => {
    return allItems.filter(i => {
      const status = i.status?.toLowerCase();
      if (status === 'completed' || status === 'cancelled') return false;
      return ['pending', 'contacted', 'confirmed'].includes(status);
    }).length;
  }, [allItems]);

  const activeInquiries = useMemo(() => inquiries.filter(i => {
    const status = i.status?.toLowerCase();
    return status === 'pending' || status === 'contacted';
  }), [inquiries]);

  const pendingInquiries = useMemo(() => inquiries.filter(i => {
    const status = i.status?.toLowerCase();
    if (status === 'completed' || status === 'cancelled') return false;
    return ['pending', 'contacted', 'confirmed'].includes(status);
  }), [inquiries]);

  const upcomingServices = useMemo(() => activeInquiries.filter(inq => (inq.orderType || 'pet') === 'service'), [activeInquiries]);
  const upcomingProductRequests = useMemo(() => activeInquiries.filter(inq => (inq.orderType || 'pet') === 'product'), [activeInquiries]);
  const upcomingPetRequests = useMemo(() => activeInquiries.filter(inq => {
    const orderType = inq.orderType || 'pet';
    return ['pet', 'adoption', 'lostfound'].includes(orderType);
  }), [activeInquiries]);

  const upcomingOtherInquiries = useMemo(() => {
    const categorizedIds = new Set([
      ...upcomingServices.map(i => i._id),
      ...upcomingProductRequests.map(i => i._id),
      ...upcomingPetRequests.map(i => i._id)
    ]);
    return activeInquiries.filter(inq => !categorizedIds.has(inq._id));
  }, [activeInquiries, upcomingServices, upcomingProductRequests, upcomingPetRequests]);

  const pendingServices = useMemo(() => pendingInquiries.filter(inq => (inq.orderType || 'pet') === 'service'), [pendingInquiries]);
  const pendingProductRequests = useMemo(() => pendingInquiries.filter(inq => (inq.orderType || 'pet') === 'product'), [pendingInquiries]);
  const pendingPetRequests = useMemo(() => pendingInquiries.filter(inq => {
    const orderType = inq.orderType || 'pet';
    return ['pet', 'adoption', 'lostfound'].includes(orderType);
  }), [pendingInquiries]);

  const pendingOtherInquiries = useMemo(() => {
    const categorizedIds = new Set([
      ...pendingServices.map(i => i._id),
      ...pendingProductRequests.map(i => i._id),
      ...pendingPetRequests.map(i => i._id)
    ]);
    return pendingInquiries.filter(inq => !categorizedIds.has(inq._id));
  }, [pendingInquiries, pendingServices, pendingProductRequests, pendingPetRequests]);

  const upcomingAppointments = useMemo(() => {
    const now = new Date();
    return appointments.filter(app => {
      if (!app || !app.date) return false;
      if (app.status?.toLowerCase() === 'cancelled') return false;
      const date = new Date(app.date);
      return !Number.isNaN(date.getTime()) && date > now;
    });
  }, [appointments]);

  const pendingAppointments = useMemo(() => appointments.filter(app => {
    const status = app.status?.toLowerCase();
    if (status === 'completed' || status === 'cancelled') return false;
    return ['pending', 'contacted', 'confirmed'].includes(status);
  }), [appointments]);

  const cancellableOrders = useMemo(() => orders.filter(order => {
    const status = order.status?.toLowerCase();
    if (status === 'completed' || status === 'cancelled' || status === 'delivered') return false;
    return true;
  }), [orders]);

  const pendingCounts = useMemo(() => {
    const base = {
      appointments: pendingAppointments.length,
      services: pendingServices.length,
      orders: 0,
      product: pendingProductRequests.length,
      pet: pendingPetRequests.length,
      other: pendingOtherInquiries.length
    };
    return { ...base, all: Object.values(base).reduce((sum, value) => sum + value, 0) };
  }, [pendingAppointments, pendingServices, pendingProductRequests, pendingPetRequests, pendingOtherInquiries]);

  // Handlers
  const isCancelling = useCallback((type, id) => actionState.type === type && actionState.id === id, [actionState]);

  const handleDeleteFiltered = useCallback(async (ids = null) => {
    const targets = Array.isArray(ids) && ids.length
      ? allItems.filter(inquiry => ids.includes(inquiry._id))
      : filteredInquiries;

    if (targets.length === 0) {
      toast.info('No items to delete.');
      return;
    }

    const appointmentsCount = targets.filter(t => t.isAppointment).length;
    const inquiriesCount = targets.filter(t => !t.isAppointment).length;
    let confirmMessage = 'Delete ';
    if (appointmentsCount > 0 && inquiriesCount > 0) {
      confirmMessage += `${targets.length} items (${appointmentsCount} appointment${appointmentsCount > 1 ? 's' : ''} and ${inquiriesCount} inquiry${inquiriesCount > 1 ? 'ies' : ''})?`;
    } else if (appointmentsCount > 0) {
      confirmMessage += `${appointmentsCount} appointment${appointmentsCount > 1 ? 's' : ''}?`;
    } else {
      confirmMessage += `${inquiriesCount} inquiry${inquiriesCount > 1 ? 'ies' : ''}?`;
    }
    confirmMessage += ' This action cannot be undone.';

    if (!window.confirm(confirmMessage)) return;

    try {
      setDeleting(true);
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Please log in to delete items');
        return;
      }

      const appointmentTargets = targets.filter(item => item.isAppointment);
      const inquiryTargets = targets.filter(item => !item.isAppointment);

      const appointmentResults = await Promise.allSettled(appointmentTargets.map(async (item) => {
        try {
          const res = await fetch(`/api/appointments/${item._id}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` }
          });
          if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            throw new Error(`${item._id}:::${data.message || `Failed to delete appointment (${res.status})`}`);
          }
          return { id: item._id, type: 'appointment' };
        } catch (err) {
          throw err;
        }
      }));

      const inquiryResults = await Promise.allSettled(inquiryTargets.map(async (item) => {
        try {
          const res = await fetch(`/api/pet-inquiries/${item._id}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` }
          });
          if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            throw new Error(`${item._id}:::${data.message || `Failed to delete inquiry (${res.status})`}`);
          }
          return { id: item._id, type: 'inquiry' };
        } catch (err) {
          throw err;
        }
      }));

      const deletedAppointmentIds = [];
      const deletedInquiryIds = [];
      const unauthorizedIds = [];
      const otherErrors = [];

      [...appointmentResults, ...inquiryResults].forEach(result => {
        if (result.status === 'fulfilled') {
          if (result.value.type === 'appointment') {
            deletedAppointmentIds.push(result.value.id);
          } else {
            deletedInquiryIds.push(result.value.id);
          }
        } else {
          const rawMessage = result.reason?.message || '';
          const [maybeId, message] = rawMessage.includes(':::') ? rawMessage.split(':::') : [null, rawMessage];
          if (message.toLowerCase().includes('unauthorized') || message.toLowerCase().includes('not found') || message.toLowerCase().includes('404')) {
            if (maybeId) unauthorizedIds.push(maybeId);
          } else {
            otherErrors.push(message || 'Failed to delete item.');
          }
        }
      });

      if (deletedAppointmentIds.length > 0) {
        setAppointments(prev => prev.filter(app => !deletedAppointmentIds.includes(app._id)));
      }
      if (deletedInquiryIds.length > 0) {
        setInquiries(prev => prev.filter(inq => !deletedInquiryIds.includes(inq._id)));
      }

      const totalDeleted = deletedAppointmentIds.length + deletedInquiryIds.length;
      if (totalDeleted > 0) {
        setLastUpdated(new Date());
        let successMessage = `Successfully deleted ${totalDeleted} item${totalDeleted > 1 ? 's' : ''}`;
        if (deletedAppointmentIds.length > 0 && deletedInquiryIds.length > 0) {
          successMessage += ` (${deletedAppointmentIds.length} appointment${deletedAppointmentIds.length > 1 ? 's' : ''} and ${deletedInquiryIds.length} inquiry${deletedInquiryIds.length > 1 ? 'ies' : ''})`;
        } else if (deletedAppointmentIds.length > 0) {
          successMessage += ` (${deletedAppointmentIds.length} appointment${deletedAppointmentIds.length > 1 ? 's' : ''})`;
        } else {
          successMessage += ` (${deletedInquiryIds.length} inquiry${deletedInquiryIds.length > 1 ? 'ies' : ''})`;
        }
        toast.success(successMessage);
      }

      if (unauthorizedIds.length > 0) {
        setError(`Some items could not be deleted because they no longer exist or you don't have access (${unauthorizedIds.length}).`);
      }
      if (otherErrors.length > 0) {
        setError(otherErrors[0]);
      }
      if (totalDeleted === 0 && unauthorizedIds.length === 0 && otherErrors.length === 0) {
        setError('No items were deleted.');
      }
    } catch (err) {
      setError(err.message || 'Failed to delete items. Please try again.');
    } finally {
      setDeleting(false);
    }
  }, [allItems, filteredInquiries]);

  const handleDeleteAppointment = useCallback(async (appointmentId) => {
    setActionState({ type: 'appointment', id: appointmentId });
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Please log in to delete appointments.');

      const res = await fetch(`/api/appointments/${appointmentId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to delete appointment.');
      }

      toast.success('Appointment request deleted');
      setAppointments(prev => prev.filter(app => app._id !== appointmentId));
      fetchInquiries();
      const user = JSON.parse(localStorage.getItem('user'));
      if (user && token) {
        const refreshRes = await fetch(`/api/appointments/user/${user.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (refreshRes.ok) {
          const refreshData = await refreshRes.json();
          setAppointments(Array.isArray(refreshData) ? refreshData : []);
        }
      }
    } catch (err) {
      toast.error(err.message || 'Unable to delete appointment.');
    } finally {
      setActionState({ type: null, id: null });
    }
  }, [fetchInquiries]);

  const handleCancelAppointment = useCallback(async (appointmentId) => {
    setActionState({ type: 'appointment', id: appointmentId });
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Please log in to cancel appointments.');

      const res = await fetch('/api/appointments/cancel', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ appointmentId })
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to cancel appointment.');
      }

      const data = await res.json();
      toast.success('Appointment cancelled');
      setAppointments(prev => prev.map(app => (app._id === appointmentId ? { ...app, status: 'cancelled', ...data.appointment } : app)));
      const user = JSON.parse(localStorage.getItem('user'));
      if (user && token) {
        const refreshRes = await fetch(`/api/appointments/user/${user.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (refreshRes.ok) {
          const refreshData = await refreshRes.json();
          setAppointments(Array.isArray(refreshData) ? refreshData : []);
        }
      }
    } catch (err) {
      toast.error(err.message || 'Unable to cancel appointment.');
    } finally {
      setActionState({ type: null, id: null });
    }
  }, []);

  const handleCancelOrder = useCallback(async (orderId) => {
    setActionState({ type: 'order', id: orderId });
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Please log in to cancel orders.');

      const res = await fetch(`/api/orders/${orderId}/cancel`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to cancel order.');
      }

      const data = await res.json();
      toast.success('Order cancelled');
      setOrders(prev => prev.map(order => (order._id === orderId ? data.order || { ...order, status: 'cancelled' } : order)));
    } catch (err) {
      toast.error(err.message || 'Unable to cancel order.');
    } finally {
      setActionState({ type: null, id: null });
    }
  }, []);

  const handleCancelInquiry = useCallback(async (inquiryId) => {
    setActionState({ type: 'inquiry', id: inquiryId });
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('Please log in to cancel.');

      const res = await fetch(`/api/pet-inquiries/${inquiryId}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to cancel request.');
      }

      const data = await res.json();
      toast.success('Request cancelled');
      setInquiries(prev => prev.map(inquiry => (
        inquiry._id === inquiryId ? data.inquiry || { ...inquiry, status: 'cancelled' } : inquiry
      )));
    } catch (err) {
      toast.error(err.message || 'Unable to cancel request.');
    } finally {
      setActionState({ type: null, id: null });
    }
  }, []);

  const handleDeleteSingleInquiry = useCallback(async (inquiryId, isAppointment, status) => {
    if (isAppointment) {
      if (!window.confirm('Delete this appointment? This action cannot be undone.')) return;
      
      try {
        setDeleting(true);
        const token = localStorage.getItem('token');
        if (!token) {
          toast.error('Please log in to delete appointments');
          return;
        }
        
        const res = await fetch(`/api/appointments/${inquiryId}`, {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
        });

        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          toast.error(data.message || `Failed to delete appointment (${res.status})`);
          return;
        }
        
        setAppointments(prev => prev.filter(app => app._id !== inquiryId));
        setInquiries(prev => prev.filter(inq => inq._id !== inquiryId));
        setLastUpdated(new Date());
        toast.success('Appointment deleted successfully');
      } catch (err) {
        toast.error(err.message || 'Failed to delete appointment');
      } finally {
        setDeleting(false);
      }
    } else {
      if (!window.confirm('Delete this inquiry? This action cannot be undone.')) return;
      
      try {
        setDeleting(true);
        const token = localStorage.getItem('token');
        if (!token) {
          toast.error('Please log in to delete inquiries');
          return;
        }
        
        const res = await fetch(`/api/pet-inquiries/${inquiryId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });

        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          toast.error(data.message || `Failed to delete inquiry (${res.status})`);
          return;
        }
        
        setInquiries(prev => prev.filter(inq => inq._id !== inquiryId));
        setLastUpdated(new Date());
        toast.success('Inquiry deleted successfully');
      } catch (err) {
        toast.error(err.message || 'Failed to delete inquiry');
      } finally {
        setDeleting(false);
      }
    }
  }, []);

  const handleModeChange = useCallback((mode) => {
    if (mode === 'upcoming') {
      navigate('?view=upcoming', { replace: true });
    } else {
      navigate('/buyer/inquiries', { replace: true });
    }
  }, [navigate]);

  return {
    // State
    inquiries,
    loading,
    error,
    activeFilter,
    setActiveFilter,
    lastUpdated,
    deleting,
    viewMode,
    appointments,
    orders,
    upcomingLoading,
    upcomingError,
    upcomingFilter,
    setUpcomingFilter,
    actionState,
    unratedAppointmentsCount,
    completedAppointmentsForRating,
    // Computed
    filteredInquiries,
    activeCounts,
    pendingActivitiesCount,
    pendingServices,
    pendingProductRequests,
    pendingPetRequests,
    pendingOtherInquiries,
    pendingAppointments,
    cancellableOrders,
    pendingCounts,
    // Handlers
    fetchInquiries,
    loadUpcoming,
    handleDeleteFiltered,
    handleDeleteAppointment,
    handleCancelAppointment,
    handleCancelOrder,
    handleCancelInquiry,
    handleDeleteSingleInquiry,
    handleModeChange,
    isCancelling
  };
};

