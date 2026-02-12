import { useEffect, useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import axios from 'axios';
import { useSocket } from '../../contexts/SocketContext';
import { API_URL } from '../../utils/lostFound/lostFoundConstants';
import { convertToPetCard } from '../../utils/lostFound/lostFoundHelpers';

export const useLostFound = () => {
  const navigate = useNavigate();
  const { socket } = useSocket();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [filterType, setFilterType] = useState(null);
  const [search, setSearch] = useState('');
  const [filterSpecies, setFilterSpecies] = useState('');
  
  const user = useMemo(() => JSON.parse(localStorage.getItem('user')) || null, []);
  const token = useMemo(() => localStorage.getItem('token'), []);
  const isSeller = user?.role === 'seller';
  const userId = user?._id || user?.id;
  const isLoggedIn = !!user && !!token;

  const [formData, setFormData] = useState({
    type: 'lost',
    petName: '',
    petType: '',
    breed: '',
    lastSeenLocation: '',
    lastSeenDate: '',
    images: [],
    sellerAddress: '',
    sellerPhone: '',
    sellerEmail: '',
    note: '',
    adoptableOrForSale: 'none',
  });

  const fetchEntries = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get(API_URL);
      const validEntries = (res.data || []).filter(entry => entry && entry._id && entry.status !== 'resolved');
      setEntries(validEntries);
      setError('');
      
      setFilterType(prev => {
        if (prev !== null) return prev;
        const lostCount = validEntries.filter(e => e.type === 'lost').length;
        const foundCount = validEntries.filter(e => e.type === 'found').length;
        if (lostCount > 0) {
          return 'lost';
        } else if (foundCount > 0) {
          return 'found';
        } else {
          return 'lost';
        }
      });
    } catch (err) {
      setError('Failed to load lost & found entries.');
      console.error('Fetch error:', err);
      setFilterType(prev => prev === null ? 'lost' : prev);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  useEffect(() => {
    if (!socket) return;
    
    const handleLostFoundCreated = (entry) => {
      if (entry && entry._id && entry.status !== 'resolved') {
        setEntries(prev => {
          const exists = prev.some(e => e && e._id === entry._id);
          if (exists) return prev;
          return [...prev, entry];
        });
        setFilterType(prev => {
          if (prev === null && entry.type) {
            return entry.type;
          }
          return prev;
        });
      }
    };

    const handleLostFoundUpdated = (entry) => {
      if (entry && entry._id) {
        setEntries(prev => {
          if (entry.status === 'resolved') {
            return prev.filter(e => e && e._id && e._id !== entry._id);
          }
          return prev.map(e => {
            if (!e || !e._id) return e;
            return e._id === entry._id ? entry : e;
          });
        });
      }
    };

    const handleLostFoundDeleted = ({ id }) => {
      if (id) {
        setEntries(prev => prev.filter(e => e && e._id && e._id !== id));
      }
    };

    socket.on('lostfound-created', handleLostFoundCreated);
    socket.on('lostfound-updated', handleLostFoundUpdated);
    socket.on('lostfound-deleted', handleLostFoundDeleted);

    return () => {
      socket.off('lostfound-created', handleLostFoundCreated);
      socket.off('lostfound-updated', handleLostFoundUpdated);
      socket.off('lostfound-deleted', handleLostFoundDeleted);
    };
  }, [socket]);

  const uniqueSpecies = useMemo(() => {
    const species = entries
      .map(entry => entry.petType)
      .filter(sp => sp && sp.trim() !== '')
      .map(sp => sp.trim());
    return [...new Set(species)].sort();
  }, [entries]);

  const filteredEntries = useMemo(() => {
    if (!filterType) {
      return [];
    }
    
    let filtered = entries.filter(entry => {
      return entry && entry._id && entry.type === filterType && entry.status !== 'resolved';
    });

    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(entry => {
        return (
          (entry.petName || '').toLowerCase().includes(q) || 
          (entry.breed || '').toLowerCase().includes(q) ||
          (entry.petType || '').toLowerCase().includes(q) ||
          (entry.lastSeenLocation || '').toLowerCase().includes(q)
        );
      });
    }

    if (filterSpecies) {
      filtered = filtered.filter(entry => {
        const petType = (entry.petType || '').toLowerCase().trim();
        return petType === filterSpecies.toLowerCase().trim();
      });
    }

    return filtered;
  }, [entries, filterType, search, filterSpecies]);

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
      } else {
        throw new Error('No image URLs returned');
      }
    } catch (err) {
      console.error('Image upload failed:', err?.response?.data || err.message);
      toast.error(`Failed to upload images: ${err?.response?.data?.error || err.message}`);
    }
  }, [token]);

  const handleDeleteEntry = useCallback(async (entryId) => {
    if (!entryId) {
      console.error('Delete called without entryId');
      return;
    }
    
    if (!window.confirm('Are you sure you want to delete this entry?')) return;
    
    try {
      const response = await axios.delete(`${API_URL}/${entryId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.status === 200 || response.status === 204) {
        toast.success('Entry deleted successfully!');
        setEntries(prev => {
          const filtered = prev.filter(e => {
            const entryIdStr = String(e._id || e.id);
            const targetIdStr = String(entryId);
            return entryIdStr !== targetIdStr;
          });
          return filtered;
        });
      }
    } catch (err) {
      console.error('Delete error:', err);
      const errorMessage = err.response?.data?.message || err.response?.data?.error || 'Failed to delete entry.';
      toast.error(errorMessage);
      
      try {
        const refreshRes = await axios.get(API_URL);
        if (refreshRes.data) {
          setEntries(refreshRes.data);
        }
      } catch (refreshErr) {
        console.warn('Failed to refresh entries after delete error:', refreshErr);
      }
    }
  }, [token]);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    
    if (!token) {
      toast.error('Please login to add lost/found entry');
      navigate('/login');
      return;
    }

    try {
      setLoading(true);
      
      const submissionData = {
        ...formData,
        contact: formData.sellerPhone || formData.sellerEmail || formData.sellerAddress || '',
      };
      
      delete submissionData.sellerAddress;
      delete submissionData.sellerPhone;
      delete submissionData.sellerEmail;
      
      const res = await axios.post(API_URL, submissionData, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });
      
      toast.success('Entry submitted successfully!');
      
      // Navigate to thank you page
      navigate('/thank-you', {
        state: {
          orderType: 'lostfound',
          itemName: formData.petName || 'Lost/Found Pet'
        }
      });
      
      setFormData({
        type: 'lost',
        petName: '',
        petType: '',
        breed: '',
        lastSeenLocation: '',
        lastSeenDate: '',
        images: [],
        sellerAddress: '',
        sellerPhone: '',
        sellerEmail: '',
        note: '',
        adoptableOrForSale: 'none',
      });
      setShowAddForm(false);
      
      const refreshRes = await axios.get(API_URL);
      setEntries(refreshRes.data || []);
    } catch (err) {
      console.error('Form submission error:', err);
      const errorMessage = err.response?.data?.message || err.response?.data?.error || 'Failed to submit entry.';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [token, formData, navigate]);

  const handleRequest = useCallback((entry) => {
    if (!token) {
      toast.error('Please login to contact about this pet');
      navigate('/login');
      return;
    }

    navigate('/delivery-details', {
      state: {
        lostfound: entry,
        orderType: 'lostfound'
      }
    });
  }, [token, navigate]);

  const resetForm = useCallback(() => {
    setFormData({
      type: 'lost',
      petName: '',
      petType: '',
      breed: '',
      lastSeenLocation: '',
      lastSeenDate: '',
      images: [],
      sellerAddress: '',
      sellerPhone: '',
      sellerEmail: '',
      note: '',
      adoptableOrForSale: 'none',
    });
    setShowAddForm(false);
  }, []);

  return {
    entries,
    loading,
    error,
    showAddForm,
    setShowAddForm,
    filterType,
    setFilterType,
    search,
    setSearch,
    filterSpecies,
    setFilterSpecies,
    formData,
    setFormData,
    uniqueSpecies,
    filteredEntries,
    isSeller,
    userId,
    isLoggedIn,
    handleImageUpload,
    handleDeleteEntry,
    handleSubmit,
    handleRequest,
    resetForm,
    convertToPetCard
  };
};


