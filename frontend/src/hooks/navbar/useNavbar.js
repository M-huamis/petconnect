import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../../contexts/CartContext';

export const useNavbar = () => {
  const user = JSON.parse(localStorage.getItem('user'));
  const userRole = user?.role || null;
  const location = useLocation();
  const navigate = useNavigate();
  const { cart, setOpen } = useCart();

  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [isShadowBanned, setIsShadowBanned] = useState(false);
  const [shadowBanInfo, setShadowBanInfo] = useState(null);
  const [userQueries, setUserQueries] = useState([]);
  const [hasPendingOrUnderReviewQuery, setHasPendingOrUnderReviewQuery] = useState(false);
  const [hasPendingQuery, setHasPendingQuery] = useState(false);
  const [hasAnyPendingQuery, setHasAnyPendingQuery] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showProfileFormModal, setShowProfileFormModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [requestForm, setRequestForm] = useState({ subject: '', message: '' });
  const [profileForm, setProfileForm] = useState({ subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submittingProfile, setSubmittingProfile] = useState(false);
  const [mounted, setMounted] = useState(false);
  const dropdownRef = useRef(null);

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const checkShadowBanStatus = async () => {
      if (!user) return;
      try {
        const token = localStorage.getItem('token');
        const [statusRes, queriesRes] = await Promise.all([
          axios.get('/api/user-queries/shadow-ban-status', {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get('/api/user-queries/my-queries', {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);
        setIsShadowBanned(statusRes.data.isShadowBanned || false);
        setShadowBanInfo(statusRes.data.shadowBan || null);
        setUserQueries(queriesRes.data || []);
        
        const hasUnderReviewQuery = queriesRes.data?.some(
          query => query.status === 'under_review'
        );
        setHasPendingOrUnderReviewQuery(hasUnderReviewQuery || false);
        
        const hasPending = queriesRes.data?.some(
          query => query.status === 'pending'
        );
        setHasPendingQuery(hasPending || false);
        
        const hasAnyPending = queriesRes.data?.some(
          query => query.status === 'pending' || query.status === 'under_review'
        );
        setHasAnyPendingQuery(hasAnyPending || false);
      } catch (err) {
        if (import.meta.env.DEV) {
          console.error('Failed to check shadow ban status:', err);
        }
      }
    };
    checkShadowBanStatus();
    const interval = setInterval(checkShadowBanStatus, 120000);
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
    };

    if (profileDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [profileDropdownOpen]);

  const handleSubmitRequest = async () => {
    if (!requestForm.subject.trim() || !requestForm.message.trim()) {
      toast.error('Please fill in both subject and message');
      return;
    }
    
    if (hasPendingQuery) {
      toast.info('You already have a pending request. Please wait for admin response.');
      setShowRequestModal(false);
      return;
    }
    
    if (hasPendingOrUnderReviewQuery) {
      toast.info('Your request is under review. Please wait for admin response.');
      setShowRequestModal(false);
      return;
    }
    
    try {
      setSubmitting(true);
      const token = localStorage.getItem('token');
      await axios.post('/api/user-queries/submit', {
        queryType: 'issue_resolution',
        subject: requestForm.subject,
        message: requestForm.message
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Request submitted successfully! Admin will review it soon.');
      setShowRequestModal(false);
      setRequestForm({ subject: '', message: '' });
      
      const [statusRes, queriesRes] = await Promise.all([
        axios.get('/api/user-queries/shadow-ban-status', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('/api/user-queries/my-queries', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);
      setIsShadowBanned(statusRes.data.isShadowBanned || false);
      setShadowBanInfo(statusRes.data.shadowBan || null);
      setUserQueries(queriesRes.data || []);
      
      const hasUnderReviewQuery = queriesRes.data?.some(
        query => query.status === 'under_review'
      );
      setHasPendingOrUnderReviewQuery(hasUnderReviewQuery || false);
      
      const hasPending = queriesRes.data?.some(
        query => query.status === 'pending'
      );
      setHasPendingQuery(hasPending || false);
      
      const hasAnyPending = queriesRes.data?.some(
        query => query.status === 'pending' || query.status === 'under_review'
      );
      setHasAnyPendingQuery(hasAnyPending || false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit request');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitProfileForm = async () => {
    if (!profileForm.subject.trim() || !profileForm.message.trim()) {
      toast.error('Please fill in both subject and message');
      return;
    }
    
    if (hasPendingQuery) {
      toast.info('You already have a pending request. Please wait for admin response.');
      setShowProfileFormModal(false);
      return;
    }
    
    if (hasPendingOrUnderReviewQuery) {
      toast.info('Your request is under review. Please wait for admin response.');
      setShowProfileFormModal(false);
      return;
    }
    
    try {
      setSubmittingProfile(true);
      const token = localStorage.getItem('token');
      const response = await axios.post('/api/user-queries/submit', {
        queryType: 'issue_resolution',
        subject: profileForm.subject,
        message: profileForm.message
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Request submitted successfully! Admin will review it soon.');
      setShowProfileFormModal(false);
      setProfileForm({ subject: '', message: '' });
      
      const [statusRes, queriesRes] = await Promise.all([
        axios.get('/api/user-queries/shadow-ban-status', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('/api/user-queries/my-queries', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);
      setIsShadowBanned(statusRes.data.isShadowBanned || false);
      setShadowBanInfo(statusRes.data.shadowBan || null);
      setUserQueries(queriesRes.data || []);
      
      const hasUnderReviewQuery = queriesRes.data?.some(
        query => query.status === 'under_review'
      );
      setHasPendingOrUnderReviewQuery(hasUnderReviewQuery || false);
      
      const hasPending = queriesRes.data?.some(
        query => query.status === 'pending'
      );
      setHasPendingQuery(hasPending || false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit request');
    } finally {
      setSubmittingProfile(false);
    }
  };

  return {
    user,
    userRole,
    profileDropdownOpen,
    setProfileDropdownOpen,
    isShadowBanned,
    shadowBanInfo,
    userQueries,
    hasPendingOrUnderReviewQuery,
    hasPendingQuery,
    hasAnyPendingQuery,
    showRequestModal,
    setShowRequestModal,
    showProfileFormModal,
    setShowProfileFormModal,
    showStatusModal,
    setShowStatusModal,
    requestForm,
    setRequestForm,
    profileForm,
    setProfileForm,
    submitting,
    submittingProfile,
    mounted,
    dropdownRef,
    isActive,
    handleSubmitRequest,
    handleSubmitProfileForm
  };
};


