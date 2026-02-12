import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

export const useAdminDashboard = () => {
  const [stats, setStats] = useState({
    totalVets: 0,
    totalSellers: 0,
    totalBuyers: 0,
    totalUsers: 0
  });
  const [analytics, setAnalytics] = useState({
    userGrowth: [],
    revenueData: [],
    ordersData: [],
    appointmentsData: [],
    categoryBreakdown: [],
    purchaseByCategory: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAllData = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };

      const [statsRes, analyticsRes] = await Promise.all([
        axios.get('/api/admin/stats', config),
        axios.get('/api/admin/analytics', config)
      ]);

      setStats(statsRes.data);
      setAnalytics(analyticsRes.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch data');
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  return {
    stats,
    analytics,
    loading,
    error,
    fetchAllData
  };
};


