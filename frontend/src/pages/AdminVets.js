import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { MdOutlineMedicalServices, MdRefresh, MdDelete, MdVisibility, MdClose } from 'react-icons/md';

const AdminVets = () => {
  const [vets, setVets] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    thisMonth: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedVet, setSelectedVet] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showShadowBanModal, setShowShadowBanModal] = useState(false);
  const [shadowBanForm, setShadowBanForm] = useState({ issueType: '', issueDescription: '' });
  const [deleting, setDeleting] = useState(false);
  const [banning, setBanning] = useState(false);

  useEffect(() => {
    fetchVets();
  }, []);

  const fetchVets = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };

      const response = await axios.get('/api/admin/vets', config);
      const vetsData = response.data;

      // Calculate stats
      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth();
      
      const thisMonthVets = vetsData.filter(vet => {
        if (!vet.createdAt) return false;
        const vetDate = new Date(vet.createdAt);
        const vetYear = vetDate.getFullYear();
        const vetMonth = vetDate.getMonth();
        return vetYear === currentYear && vetMonth === currentMonth;
      });

      setStats({
        total: vetsData.length,
        thisMonth: thisMonthVets.length
      });

      setVets(vetsData);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch vets');
      console.error('Error fetching vets:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleView = async (vet) => {
    try {
      const token = localStorage.getItem('token');
      const userId = vet.user?._id || vet.user;
      if (!userId) {
        toast.error('User ID not found');
        return;
      }
      const res = await axios.get(`/api/admin/users/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSelectedVet(res.data);
      setShowViewModal(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to fetch user details');
    }
  };

  const handleShadowBan = (vet) => {
    const userId = vet.user?._id || vet.user;
    setSelectedVet({ ...vet, userId });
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
      const userId = selectedVet.userId || selectedVet.user?._id || selectedVet.user;
      await axios.post('/api/admin/shadow-ban', {
        userId,
        issueType: shadowBanForm.issueType,
        issueDescription: shadowBanForm.issueDescription
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('User shadow banned successfully');
      setShowShadowBanModal(false);
      setShadowBanForm({ issueType: '', issueDescription: '' });
      fetchVets();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to shadow ban user');
    } finally {
      setBanning(false);
    }
  };

  const handleDelete = async (vet) => {
    if (!window.confirm(`Are you sure you want to delete ${vet.fullName || vet.user?.name || 'this vet'}? This action cannot be undone.`)) {
      return;
    }
    try {
      setDeleting(true);
      const token = localStorage.getItem('token');
      const userId = vet.user?._id || vet.user;
      await axios.delete(`/api/admin/users/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('User deleted successfully');
      fetchVets();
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
          <p className="text-gray-600">Loading vets...</p>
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
          <h1 className="text-3xl font-extrabold text-gray-900" style={{ fontFamily: "'Baloo 2', cursive" }}>Vets Management</h1>
          <p className="text-gray-600 mt-1" style={{ fontFamily: "'Baloo 2', cursive" }}>View and manage all registered veterinarians</p>
        </div>
        <button
          onClick={fetchVets}
          className="flex items-center gap-2 px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-semibold transition-colors"
        >
          <MdRefresh className="w-5 h-5" />
          Refresh
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1" style={{ fontFamily: "'Baloo 2', cursive" }}>Total Vets</p>
              <p className="text-3xl font-bold text-gray-900" style={{ fontFamily: "'Baloo 2', cursive" }}>{stats.total}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <MdOutlineMedicalServices className="text-2xl text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1" style={{ fontFamily: "'Baloo 2', cursive" }}>This Month</p>
              <p className="text-3xl font-bold text-gray-900" style={{ fontFamily: "'Baloo 2', cursive" }}>{stats.thisMonth}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <MdOutlineMedicalServices className="text-2xl text-green-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Vets Table */}
      <div className="bg-white rounded-xl shadow-md border border-gray-200">
        <div className="p-4">
          <h2 className="text-lg font-bold text-gray-900 mb-3" style={{ fontFamily: "'Baloo 2', cursive" }}>All Vets</h2>
          <div className="overflow-x-auto">
            <table className="w-full divide-y divide-gray-200 min-w-[800px]">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Specialization</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fee</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Joined</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {vets.map((vet) => (
                  <tr key={vet._id} className="hover:bg-gray-50">
                    <td className="px-3 py-2 text-xs font-medium text-gray-900 max-w-[120px] truncate">
                      {vet.fullName || vet.user?.name || 'N/A'}
                    </td>
                    <td className="px-3 py-2 text-xs text-gray-500 max-w-[150px] truncate">
                      {vet.user?.email || 'N/A'}
                    </td>
                    <td className="px-3 py-2 text-xs text-gray-500 max-w-[180px] truncate">
                      {Array.isArray(vet.specialization) 
                        ? vet.specialization.join(', ') 
                        : vet.specialization || vet.specialty || 'N/A'}
                    </td>
                    <td className="px-3 py-2 text-xs text-gray-500 max-w-[200px] truncate">
                      {vet.clinicAddress || vet.location || 'N/A'}
                    </td>
                    <td className="px-3 py-2 text-xs text-gray-500 whitespace-nowrap">
                      {vet.consultationFee ? `Rs ${vet.consultationFee.toLocaleString()}` : 'N/A'}
                    </td>
                    <td className="px-3 py-2 text-xs text-gray-500 whitespace-nowrap">
                      {new Date(vet.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-3 py-2 text-xs font-medium whitespace-nowrap">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleView(vet)}
                          className="text-blue-600 hover:text-blue-800 p-1 rounded hover:bg-blue-50"
                          title="View Details"
                        >
                          <MdVisibility className="w-4 h-4" />
                        </button>
                        {!vet.user?.isShadowBanned && (
                          <button
                            onClick={() => handleShadowBan(vet)}
                            className="text-orange-600 hover:text-orange-800 p-1 rounded hover:bg-orange-50 text-xs"
                            title="Shadow Ban"
                          >
                            ⚠️
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(vet)}
                          disabled={deleting}
                          className="text-red-600 hover:text-red-800 p-1 rounded hover:bg-red-50 disabled:opacity-50"
                          title="Delete"
                        >
                          <MdDelete className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {vets.length === 0 && (
              <div className="text-center py-8 text-gray-500 text-sm">
                No vets found
              </div>
            )}
          </div>
        </div>
      </div>

      {/* View Modal */}
      {showViewModal && selectedVet && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">User Details</h2>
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
                <p className="text-gray-900">{selectedVet.name || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Email</label>
                <p className="text-gray-900">{selectedVet.email || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Role</label>
                <p className="text-gray-900 capitalize">{selectedVet.role || 'N/A'}</p>
              </div>
              {selectedVet.vetProfile && (
                <>
                  <div>
                    <label className="text-sm font-semibold text-gray-700">Specialization</label>
                    <p className="text-gray-900">
                      {Array.isArray(selectedVet.vetProfile.specialization)
                        ? selectedVet.vetProfile.specialization.join(', ')
                        : selectedVet.vetProfile.specialization || selectedVet.vetProfile.specialty || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700">Location</label>
                    <p className="text-gray-900">{selectedVet.vetProfile.clinicAddress || selectedVet.vetProfile.location || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700">Consultation Fee</label>
                    <p className="text-gray-900">
                      {selectedVet.vetProfile.consultationFee ? `Rs ${selectedVet.vetProfile.consultationFee.toLocaleString()}` : 'N/A'}
                    </p>
                  </div>
                </>
              )}
              <div>
                <label className="text-sm font-semibold text-gray-700">Joined</label>
                <p className="text-gray-900">{new Date(selectedVet.createdAt).toLocaleDateString()}</p>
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

export default AdminVets;

