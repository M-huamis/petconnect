import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { MdPeople, MdRefresh, MdShoppingCart, MdTrendingUp, MdDelete, MdVisibility, MdClose } from 'react-icons/md';

const AdminBuyers = () => {
  const [buyers, setBuyers] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    thisMonth: 0,
    totalOrders: 0,
    totalSpent: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedBuyer, setSelectedBuyer] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showShadowBanModal, setShowShadowBanModal] = useState(false);
  const [shadowBanForm, setShadowBanForm] = useState({ issueType: '', issueDescription: '' });
  const [deleting, setDeleting] = useState(false);
  const [banning, setBanning] = useState(false);

  useEffect(() => {
    fetchBuyers();
  }, []);

  const fetchBuyers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };

      const response = await axios.get('/api/admin/buyers', config);
      const buyersData = response.data;

      // Calculate stats
      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth();
      
      const thisMonthBuyers = buyersData.filter(buyer => {
        if (!buyer.createdAt) return false;
        const buyerDate = new Date(buyer.createdAt);
        const buyerYear = buyerDate.getFullYear();
        const buyerMonth = buyerDate.getMonth();
        return buyerYear === currentYear && buyerMonth === currentMonth;
      });

      const totalOrders = buyersData.reduce((sum, buyer) => sum + (buyer.orderCount || 0), 0);
      const totalSpent = buyersData.reduce((sum, buyer) => sum + (buyer.totalSpent || 0), 0);

      setStats({
        total: buyersData.length,
        thisMonth: thisMonthBuyers.length,
        totalOrders,
        totalSpent
      });

      setBuyers(buyersData);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch buyers');
      console.error('Error fetching buyers:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleView = async (buyer) => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`/api/admin/users/${buyer._id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSelectedBuyer(res.data);
      setShowViewModal(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to fetch user details');
    }
  };

  const handleShadowBan = (buyer) => {
    setSelectedBuyer(buyer);
    setShadowBanForm({ issueType: '', issueDescription: '' });
    setShowShadowBanModal(true);
  };

  const handleShadowBanSubmit = async () => {
    if (!shadowBanForm.issueType || !shadowBanForm.issueDescription.trim()) {
      toast.error('Please select issue type and provide description');
      return;
    }
    try {
      setBanning(true);
      const token = localStorage.getItem('token');
      await axios.post('/api/admin/shadow-ban', {
        userId: selectedBuyer._id,
        issueType: shadowBanForm.issueType,
        issueDescription: shadowBanForm.issueDescription
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('User shadow banned successfully');
      setShowShadowBanModal(false);
      setShadowBanForm({ issueType: '', issueDescription: '' });
      fetchBuyers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to shadow ban user');
    } finally {
      setBanning(false);
    }
  };

  const handleDelete = async (buyer) => {
    if (!window.confirm(`Are you sure you want to delete ${buyer.name || 'this buyer'}? This action cannot be undone.`)) {
      return;
    }
    try {
      setDeleting(true);
      const token = localStorage.getItem('token');
      await axios.delete(`/api/admin/users/${buyer._id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('User deleted successfully');
      fetchBuyers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <MdRefresh className="w-12 h-12 text-yellow-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading buyers...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900" style={{ fontFamily: "'Baloo 2', cursive" }}>Buyers Management</h1>
          <p className="text-gray-600 mt-1" style={{ fontFamily: "'Baloo 2', cursive" }}>View and manage all registered buyers</p>
        </div>
        <button
          onClick={fetchBuyers}
          className="flex items-center gap-2 px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-semibold transition-colors"
        >
          <MdRefresh className="w-5 h-5" />
          Refresh
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1" style={{ fontFamily: "'Baloo 2', cursive" }}>Total Buyers</p>
              <p className="text-3xl font-bold text-gray-900" style={{ fontFamily: "'Baloo 2', cursive" }}>{stats.total}</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
              <MdPeople className="text-2xl text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1" style={{ fontFamily: "'Baloo 2', cursive" }}>This Month</p>
              <p className="text-3xl font-bold text-gray-900" style={{ fontFamily: "'Baloo 2', cursive" }}>{stats.thisMonth}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <MdPeople className="text-2xl text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1" style={{ fontFamily: "'Baloo 2', cursive" }}>Total Orders</p>
              <p className="text-3xl font-bold text-gray-900" style={{ fontFamily: "'Baloo 2', cursive" }}>{stats.totalOrders}</p>
            </div>
            <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
              <MdShoppingCart className="text-2xl text-indigo-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1" style={{ fontFamily: "'Baloo 2', cursive" }}>Total Spent</p>
              <p className="text-3xl font-bold text-gray-900" style={{ fontFamily: "'Baloo 2', cursive" }}>Rs {stats.totalSpent.toLocaleString()}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
              <MdTrendingUp className="text-2xl text-yellow-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Buyers Table */}
      <div className="bg-white rounded-xl shadow-md border border-gray-200">
        <div className="p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4" style={{ fontFamily: "'Baloo 2', cursive" }}>All Buyers</h2>
          <div>
            <table className="w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Orders</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Spent</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Joined</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {buyers.map((buyer) => (
                  <tr key={buyer._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {buyer.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {buyer.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {buyer.orderCount || 0}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      Rs {buyer.totalSpent?.toLocaleString() || 0}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(buyer.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleView(buyer)}
                          className="text-blue-600 hover:text-blue-800 p-1 rounded hover:bg-blue-50"
                          title="View Details"
                        >
                          <MdVisibility className="w-5 h-5" />
                        </button>
                        {!buyer.isShadowBanned && (
                          <button
                            onClick={() => handleShadowBan(buyer)}
                            className="text-orange-600 hover:text-orange-800 p-1 rounded hover:bg-orange-50"
                            title="Shadow Ban"
                          >
                            ⚠️
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(buyer)}
                          disabled={deleting}
                          className="text-red-600 hover:text-red-800 p-1 rounded hover:bg-red-50 disabled:opacity-50"
                          title="Delete"
                        >
                          <MdDelete className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {buyers.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No buyers found
              </div>
            )}
          </div>
        </div>
      </div>

      {/* View Modal */}
      {showViewModal && selectedBuyer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Buyer Details</h2>
              <button
                onClick={() => setShowViewModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <MdClose className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-700">Name</label>
                <p className="text-gray-900">{selectedBuyer.name || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Email</label>
                <p className="text-gray-900">{selectedBuyer.email || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Role</label>
                <p className="text-gray-900 capitalize">{selectedBuyer.role || 'N/A'}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-gray-700">Total Orders</label>
                  <p className="text-gray-900">{selectedBuyer.orderCount || 0}</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700">Total Spent</label>
                  <p className="text-gray-900">Rs {selectedBuyer.totalSpent?.toLocaleString() || 0}</p>
                </div>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Joined</label>
                <p className="text-gray-900">{new Date(selectedBuyer.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Shadow Ban Modal */}
      {showShadowBanModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Shadow Ban User</h2>
              <button
                onClick={() => setShowShadowBanModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <MdClose className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Issue Type *</label>
                <select
                  value={shadowBanForm.issueType}
                  onChange={(e) => setShadowBanForm({ ...shadowBanForm, issueType: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  required
                >
                  <option value="">Select Issue Type</option>
                  <option value="spam">Spam Activity</option>
                  <option value="inappropriate_content">Inappropriate Content</option>
                  <option value="fraud">Fraudulent Activity</option>
                  <option value="violation_of_terms">Violation of Terms</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Issue Description *</label>
                <textarea
                  value={shadowBanForm.issueDescription}
                  onChange={(e) => setShadowBanForm({ ...shadowBanForm, issueDescription: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  rows="4"
                  placeholder="Describe the issue that led to this shadow ban..."
                  required
                />
              </div>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <p className="text-sm text-yellow-800">
                  <strong>Note:</strong> This will shadow ban the user, making them invisible to other users. They will receive a notification about the ban and can submit a resolution request.
                </p>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleShadowBanSubmit}
                  disabled={banning}
                  className="flex-1 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-semibold transition-colors disabled:opacity-50"
                >
                  {banning ? 'Banning...' : 'Shadow Ban User'}
                </button>
                <button
                  onClick={() => setShowShadowBanModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 hover:bg-gray-50 rounded-lg font-semibold transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBuyers;

