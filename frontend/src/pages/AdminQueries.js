import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { MdRefresh, MdVisibility, MdCheckCircle, MdCancel, MdClose, MdDelete } from 'react-icons/md';

const AdminQueries = () => {
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedQuery, setSelectedQuery] = useState(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewForm, setReviewForm] = useState({ status: 'approved', adminResponse: '' });
  const [reviewing, setReviewing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deletingAll, setDeletingAll] = useState(false);

  useEffect(() => {
    fetchQueries();
  }, []);

  const fetchQueries = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await axios.get('/api/admin/queries', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setQueries(res.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch queries');
      console.error('Error fetching queries:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = (query) => {
    setSelectedQuery(query);
    setReviewForm({
      status: query.status === 'pending' ? 'approved' : query.status,
      adminResponse: query.adminResponse || ''
    });
    setShowReviewModal(true);
  };

  const handleReviewSubmit = async () => {
    try {
      setReviewing(true);
      const token = localStorage.getItem('token');
      await axios.put(`/api/admin/queries/${selectedQuery._id}/review`, reviewForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Query reviewed successfully');
      setShowReviewModal(false);
      fetchQueries();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to review query');
    } finally {
      setReviewing(false);
    }
  };

  const handleDeleteQuery = async (queryId) => {
    if (!window.confirm('Are you sure you want to delete this query?')) {
      return;
    }
    try {
      setDeleting(true);
      const token = localStorage.getItem('token');
      await axios.delete(`/api/admin/queries/${queryId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Query deleted successfully');
      fetchQueries();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete query');
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteAll = async () => {
    if (!window.confirm('Are you sure you want to delete ALL queries? This action cannot be undone.')) {
      return;
    }
    try {
      setDeletingAll(true);
      const token = localStorage.getItem('token');
      await axios.delete('/api/admin/queries', {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('All queries deleted successfully');
      fetchQueries();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete all queries');
    } finally {
      setDeletingAll(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      under_review: 'bg-blue-100 text-blue-800 border-blue-300',
      approved: 'bg-green-100 text-green-800 border-green-300',
      rejected: 'bg-red-100 text-red-800 border-red-300'
    };
    return badges[status] || badges.pending;
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending: 'Pending',
      under_review: 'Under Review',
      approved: 'Approved',
      rejected: 'Rejected'
    };
    return labels[status] || status;
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <MdRefresh className="w-12 h-12 text-yellow-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading queries...</p>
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

  const pendingQueries = queries.filter(q => q.status === 'pending');
  const underReviewQueries = queries.filter(q => q.status === 'under_review');
  const otherQueries = queries.filter(q => q.status !== 'pending' && q.status !== 'under_review');

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">User Queries Management</h1>
          <p className="text-gray-600 mt-1">Review and manage user resolution requests</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchQueries}
            className="flex items-center gap-2 px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-semibold transition-colors"
          >
            <MdRefresh className="w-5 h-5" />
            Refresh
          </button>
          {queries.length > 0 && (
            <button
              onClick={handleDeleteAll}
              disabled={deletingAll}
              className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-semibold transition-colors disabled:opacity-50"
            >
              <MdDelete className="w-5 h-5" />
              {deletingAll ? 'Deleting...' : 'Delete All'}
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Queries</p>
              <p className="text-3xl font-bold text-gray-900">{queries.length}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <MdVisibility className="text-2xl text-blue-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Pending</p>
              <p className="text-3xl font-bold text-yellow-600">{pendingQueries.length}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
              <MdRefresh className="text-2xl text-yellow-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Approved</p>
              <p className="text-3xl font-bold text-green-600">{queries.filter(q => q.status === 'approved').length}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <MdCheckCircle className="text-2xl text-green-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">Under Review</p>
              <p className="text-3xl font-bold text-blue-600">{underReviewQueries.length}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <MdRefresh className="text-2xl text-blue-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Pending Queries Section */}
      {pendingQueries.length > 0 && (
        <div className="bg-white rounded-xl shadow-md border border-gray-200">
          <div className="p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Pending Queries ({pendingQueries.length})</h2>
            <div className="space-y-4">
              {pendingQueries.map((query) => (
                <div key={query._id} className="border border-yellow-200 rounded-lg p-4 bg-yellow-50">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">{query.subject}</h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${getStatusBadge(query.status)}`}>
                          {getStatusLabel(query.status)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">
                        <strong>User:</strong> {query.user?.name || 'N/A'} ({query.user?.email || 'N/A'}) - {query.user?.role || 'N/A'}
                      </p>
                      <p className="text-sm text-gray-700 mb-2">{query.message}</p>
                      <p className="text-xs text-gray-500">
                        Submitted: {new Date(query.createdAt).toLocaleString()}
                      </p>
                      {query.shadowBanId && (
                        <div className="mt-2 p-2 bg-orange-100 border border-orange-200 rounded text-xs text-orange-800">
                          <strong>Shadow Ban Issue:</strong> {query.shadowBanId.issueType} - {query.shadowBanId.issueDescription}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => handleReview(query)}
                      className="ml-4 px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-semibold transition-colors"
                    >
                      Review
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Under Review Queries Section */}
      {underReviewQueries.length > 0 && (
        <div className="bg-white rounded-xl shadow-md border border-gray-200">
          <div className="p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Under Review Queries ({underReviewQueries.length})</h2>
            <p className="text-sm text-gray-600 mb-4">These queries are under review. You can update their status to Approved or Rejected.</p>
            <div className="space-y-4">
              {underReviewQueries.map((query) => (
                <div key={query._id} className="border border-blue-200 rounded-lg p-4 bg-blue-50">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">{query.subject}</h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${getStatusBadge(query.status)}`}>
                          {getStatusLabel(query.status)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">
                        <strong>User:</strong> {query.user?.name || 'N/A'} ({query.user?.email || 'N/A'}) - {query.user?.role || 'N/A'}
                      </p>
                      <p className="text-sm text-gray-700 mb-2">{query.message}</p>
                      <p className="text-xs text-gray-500">
                        Submitted: {new Date(query.createdAt).toLocaleString()}
                        {query.reviewedAt && (
                          <span className="ml-2">• Reviewed: {new Date(query.reviewedAt).toLocaleString()}</span>
                        )}
                      </p>
                      {query.adminResponse && (
                        <div className="mt-2 p-2 bg-gray-100 border border-gray-200 rounded text-xs text-gray-700">
                          <strong>Previous Admin Response:</strong> {query.adminResponse}
                        </div>
                      )}
                      {query.shadowBanId && (
                        <div className="mt-2 p-2 bg-orange-100 border border-orange-200 rounded text-xs text-orange-800">
                          <strong>Shadow Ban Issue:</strong> {query.shadowBanId.issueType} - {query.shadowBanId.issueDescription}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => handleReview(query)}
                      className="ml-4 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-semibold transition-colors"
                    >
                      Update Status
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* All Queries Table */}
      <div className="bg-white rounded-xl shadow-md border border-gray-200">
        <div className="p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">All Queries</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Submitted</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {otherQueries.map((query) => (
                  <tr key={query._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div>
                        <div className="font-medium text-gray-900">{query.user?.name || 'N/A'}</div>
                        <div className="text-gray-500">{query.user?.email || 'N/A'}</div>
                        <div className="text-xs text-gray-400 capitalize">{query.user?.role || 'N/A'}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">{query.subject}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${getStatusBadge(query.status)}`}>
                        {getStatusLabel(query.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(query.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleReview(query)}
                          className="text-blue-600 hover:text-blue-800 p-1 rounded hover:bg-blue-50"
                          title="Review Query"
                        >
                          <MdVisibility className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDeleteQuery(query._id)}
                          disabled={deleting}
                          className="text-red-600 hover:text-red-800 p-1 rounded hover:bg-red-50 disabled:opacity-50"
                          title="Delete Query"
                        >
                          <MdDelete className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {queries.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No queries found
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Review Modal */}
      {showReviewModal && selectedQuery && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Review Query</h2>
              <button
                onClick={() => setShowReviewModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <MdClose className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-700">User</label>
                <p className="text-gray-900">{selectedQuery.user?.name || 'N/A'} ({selectedQuery.user?.email || 'N/A'})</p>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Subject</label>
                <p className="text-gray-900">{selectedQuery.subject}</p>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Message</label>
                <p className="text-gray-900 whitespace-pre-wrap">{selectedQuery.message}</p>
              </div>
              {selectedQuery.shadowBanId && (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                  <label className="text-sm font-semibold text-orange-800">Shadow Ban Details</label>
                  <p className="text-sm text-orange-700 mt-1">
                    <strong>Issue Type:</strong> {selectedQuery.shadowBanId.issueType}
                  </p>
                  <p className="text-sm text-orange-700">
                    <strong>Description:</strong> {selectedQuery.shadowBanId.issueDescription}
                  </p>
                </div>
              )}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Review Status *</label>
                <select
                  value={reviewForm.status}
                  onChange={(e) => setReviewForm({ ...reviewForm, status: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                >
                  <option value="approved">Approve</option>
                  <option value="rejected">Reject</option>
                  <option value="under_review">Under Review</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Admin Response</label>
                <textarea
                  value={reviewForm.adminResponse}
                  onChange={(e) => setReviewForm({ ...reviewForm, adminResponse: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  rows="4"
                  placeholder="Optional response message for the user..."
                />
              </div>
              {reviewForm.status === 'approved' && selectedQuery.shadowBanId && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <p className="text-sm text-green-800">
                    <strong>Note:</strong> Approving this query will automatically remove the user's shadow ban and make their profile visible again.
                  </p>
                </div>
              )}
              {selectedQuery.status === 'under_review' && reviewForm.status === 'approved' && selectedQuery.shadowBanId && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-sm text-blue-800">
                    <strong>Update:</strong> This query is currently under review. Changing status to Approved will remove the shadow ban.
                  </p>
                </div>
              )}
              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleReviewSubmit}
                  disabled={reviewing}
                  className={`flex-1 px-4 py-2 text-white rounded-lg font-semibold transition-colors disabled:opacity-50 ${
                    reviewForm.status === 'approved' 
                      ? 'bg-green-500 hover:bg-green-600' 
                      : reviewForm.status === 'rejected'
                      ? 'bg-red-500 hover:bg-red-600'
                      : 'bg-blue-500 hover:bg-blue-600'
                  }`}
                >
                  {reviewing ? 'Processing...' : `Mark as ${getStatusLabel(reviewForm.status)}`}
                </button>
                <button
                  onClick={() => setShowReviewModal(false)}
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

export default AdminQueries;

