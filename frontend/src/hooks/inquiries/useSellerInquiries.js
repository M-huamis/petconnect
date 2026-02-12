import { useState, useEffect, useMemo, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useSocket } from '../../contexts/SocketContext';
import { calculateInquirySummary, filterInquiries } from '../../utils/inquiries/sellerInquiryHelpers';

export const useSellerInquiries = () => {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [activeFilter, setActiveFilter] = useState('active');
  const [lastUpdated, setLastUpdated] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { socket } = useSocket();

  const fetchInquiries = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/pet-inquiries/seller-inquiries', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setInquiries(res.data);
      setLastUpdated(new Date());
    } catch (err) {
      setError('Failed to load inquiries');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInquiries();
  }, [fetchInquiries]);

  useEffect(() => {
    if (!socket) return;

    const handleInquiryDeleted = (data) => {
      if (data?.inquiryId) {
        setInquiries(prev => prev.filter(inq => inq._id !== data.inquiryId));
        setLastUpdated(new Date());
        if (selectedInquiry && selectedInquiry._id === data.inquiryId) {
          setSelectedInquiry(null);
        }
      } else {
        fetchInquiries();
      }
    };

    socket.on('inquiry-deleted', handleInquiryDeleted);
    socket.on('inquiries-updated', fetchInquiries);

    return () => {
      socket.off('inquiry-deleted', handleInquiryDeleted);
      socket.off('inquiries-updated', fetchInquiries);
    };
  }, [socket, selectedInquiry, fetchInquiries]);

  const inquirySummary = useMemo(() => {
    return calculateInquirySummary(inquiries);
  }, [inquiries]);

  const filteredInquiries = useMemo(() => {
    return filterInquiries(inquiries, activeFilter);
  }, [inquiries, activeFilter]);

  const handleDeleteInquiry = useCallback(async (inquiryId, e) => {
    if (e) e.stopPropagation();
    
    if (!window.confirm('Delete this inquiry? This action cannot be undone.')) return;
    
    setDeleting(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Please log in to delete inquiries');
        return;
      }
      
      const response = await axios.delete(`/api/pet-inquiries/${inquiryId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data?.success !== false) {
        setInquiries(prev => prev.filter(i => i._id !== inquiryId));
        if (selectedInquiry && selectedInquiry._id === inquiryId) {
          setSelectedInquiry(null);
        }
        toast.success('Inquiry deleted successfully');
      } else {
        toast.error('Failed to delete inquiry. Please try again.');
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to delete inquiry';
      toast.error(`${errorMessage}${err.response?.status ? ` (${err.response.status})` : ''}`);
    } finally {
      setDeleting(false);
    }
  }, [selectedInquiry]);

  const handleDeleteAllCompleted = useCallback(async () => {
    if (!window.confirm('Delete all non-pending inquiries (completed, cancelled, and contacted)? This action cannot be undone.')) return;
    
    setLoading(true);
    setSelectedInquiry(null);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.delete('/api/pet-inquiries/completed/all', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      await fetchInquiries();
      
      const deletedCount = res.data?.deletedCount || 0;
      if (deletedCount > 0) {
        alert(`Deleted ${deletedCount} non-pending inquiries successfully`);
      } else {
        alert('No non-pending inquiries to delete');
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to delete inquiries';
      alert(errorMessage);
      console.error('Delete all completed error:', err);
    } finally {
      setLoading(false);
    }
  }, [fetchInquiries]);

  const updateInquiryStatus = useCallback(async (inquiryId, status, inquiryType) => {
    try {
      const token = localStorage.getItem('token');
      let res;
      
      // Check if this is a booking (service booking) or regular inquiry
      if (inquiryType === 'booking') {
        // Map inquiry status to booking status
        const bookingStatusMap = {
          'contacted': 'confirmed',
          'completed': 'completed',
          'cancelled': 'cancelled',
          'pending': 'pending'
        };
        const bookingStatus = bookingStatusMap[status] || status;
        
        res = await axios.patch(`/api/services/bookings/status`, 
          { bookingId: inquiryId, status: bookingStatus },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } else {
        // Regular inquiry
        res = await axios.patch(`/api/pet-inquiries/${inquiryId}/status`, 
          { status },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }
      
      const statusMessages = {
        contacted: 'Inquiry marked as contacted. Buyer has been notified.',
        completed: 'Inquiry marked as completed. Buyer has been notified.',
        cancelled: 'Inquiry has been cancelled. Buyer has been notified.',
        confirmed: 'Booking confirmed. Buyer has been notified.'
      };
      
      if (statusMessages[status] || statusMessages[bookingStatusMap?.[status]]) {
        alert(statusMessages[status] || statusMessages[bookingStatusMap?.[status]]);
      }
      
      if (selectedInquiry && selectedInquiry._id === inquiryId) {
        const updatedInquiry = {
          ...res.data,
          type: res.data.type || inquiryType || 'inquiry',
          orderType: res.data.orderType || selectedInquiry.orderType
        };
        setSelectedInquiry(updatedInquiry);
      }
      
      await fetchInquiries();
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to update status';
      alert(errorMessage);
      console.error('Update status error:', err);
    }
  }, [selectedInquiry, fetchInquiries]);

  return {
    // State
    inquiries,
    loading,
    error,
    selectedInquiry,
    setSelectedInquiry,
    activeFilter,
    setActiveFilter,
    lastUpdated,
    deleting,
    // Computed
    inquirySummary,
    filteredInquiries,
    // Handlers
    fetchInquiries,
    handleDeleteInquiry,
    handleDeleteAllCompleted,
    updateInquiryStatus
  };
};

