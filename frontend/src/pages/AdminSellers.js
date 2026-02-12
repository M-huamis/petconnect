import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { MdStore, MdRefresh, MdPets, MdShoppingCart, MdMiscellaneousServices, MdDelete, MdVisibility, MdClose } from 'react-icons/md';

const AdminSellers = () => {
  const [sellers, setSellers] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    totalServices: 0,
    totalProducts: 0,
    totalPets: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedSeller, setSelectedSeller] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showShadowBanModal, setShowShadowBanModal] = useState(false);
  const [shadowBanForm, setShadowBanForm] = useState({ issueType: '', issueDescription: '' });
  const [deleting, setDeleting] = useState(false);
  const [banning, setBanning] = useState(false);
  const [sellerProducts, setSellerProducts] = useState([]);
  const [sellerPets, setSellerPets] = useState([]);
  const [sellerServices, setSellerServices] = useState([]);
  const [loadingDetails, setLoadingDetails] = useState(false);

  useEffect(() => {
    fetchSellers();
  }, []);

  const fetchSellers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };

      const response = await axios.get('/api/admin/sellers', config);
      const sellersData = response.data;

      // Calculate stats
      const totalProducts = sellersData.reduce((sum, seller) => sum + (seller.productCount || 0), 0);
      const totalPets = sellersData.reduce((sum, seller) => sum + (seller.petCount || 0), 0);
      const totalServices = sellersData.reduce((sum, seller) => sum + (seller.serviceCount || 0), 0);

      setStats({
        total: sellersData.length,
        totalServices,
        totalProducts,
        totalPets
      });

      setSellers(sellersData);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch sellers');
      console.error('Error fetching sellers:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleView = async (seller) => {
    try {
      setLoadingDetails(true);
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      // Fetch seller details and their products, pets, and services
      const [sellerRes, productsRes, petsRes, servicesRes] = await Promise.all([
        axios.get(`/api/admin/users/${seller._id}`, { headers }),
        axios.get(`/api/admin/products`, { 
          headers,
          params: { seller: seller._id }
        }).catch(() => ({ data: [] })),
        axios.get(`/api/admin/pets`, { 
          headers,
          params: { listedBy: seller._id }
        }).catch(() => ({ data: [] })),
        axios.get(`/api/admin/services`, { 
          headers,
          params: { provider: seller._id }
        }).catch(() => ({ data: [] }))
      ]);
      
      setSelectedSeller(sellerRes.data);
      setSellerProducts(Array.isArray(productsRes.data) ? productsRes.data : []);
      setSellerPets(Array.isArray(petsRes.data) ? petsRes.data : []);
      setSellerServices(Array.isArray(servicesRes.data) ? servicesRes.data : []);
      setShowViewModal(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to fetch seller details');
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleShadowBan = (seller) => {
    setSelectedSeller(seller);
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
        userId: selectedSeller._id,
        issueType: shadowBanForm.issueType,
        issueDescription: shadowBanForm.issueDescription
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('User shadow banned successfully');
      setShowShadowBanModal(false);
      setShadowBanForm({ issueType: '', issueDescription: '' });
      fetchSellers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to shadow ban user');
    } finally {
      setBanning(false);
    }
  };

  const handleDelete = async (seller) => {
    if (!window.confirm(`Are you sure you want to delete ${seller.name || 'this seller'}? This action cannot be undone.`)) {
      return;
    }
    try {
      setDeleting(true);
      const token = localStorage.getItem('token');
      await axios.delete(`/api/admin/users/${seller._id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('User deleted successfully');
      fetchSellers();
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
          <p className="text-gray-600">Loading sellers...</p>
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
          <h1 className="text-3xl font-extrabold text-gray-900" style={{ fontFamily: "'Baloo 2', cursive" }}>Sellers Management</h1>
          <p className="text-gray-600 mt-1" style={{ fontFamily: "'Baloo 2', cursive" }}>View and manage all registered sellers</p>
        </div>
        <button
          onClick={fetchSellers}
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
              <p className="text-sm text-gray-600 mb-1" style={{ fontFamily: "'Baloo 2', cursive" }}>Total Sellers</p>
              <p className="text-3xl font-bold text-gray-900" style={{ fontFamily: "'Baloo 2', cursive" }}>{stats.total}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <MdStore className="text-2xl text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1" style={{ fontFamily: "'Baloo 2', cursive" }}>Total Services</p>
              <p className="text-3xl font-bold text-gray-900" style={{ fontFamily: "'Baloo 2', cursive" }}>{stats.totalServices}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <MdMiscellaneousServices className="text-2xl text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1" style={{ fontFamily: "'Baloo 2', cursive" }}>Total Products</p>
              <p className="text-3xl font-bold text-gray-900" style={{ fontFamily: "'Baloo 2', cursive" }}>{stats.totalProducts}</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
              <MdShoppingCart className="text-2xl text-orange-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1" style={{ fontFamily: "'Baloo 2', cursive" }}>Total Pets</p>
              <p className="text-3xl font-bold text-gray-900" style={{ fontFamily: "'Baloo 2', cursive" }}>{stats.totalPets}</p>
            </div>
            <div className="w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center">
              <MdPets className="text-2xl text-pink-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Sellers Table */}
      <div className="bg-white rounded-xl shadow-md border border-gray-200">
        <div className="p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4" style={{ fontFamily: "'Baloo 2', cursive" }}>All Sellers</h2>
          <div>
            <table className="w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Products</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pets</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Services</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Joined</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {sellers.map((seller) => (
                  <tr key={seller._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {seller.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {seller.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {seller.productCount || 0}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {seller.petCount || 0}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {seller.serviceCount || 0}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(seller.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleView(seller)}
                          className="text-blue-600 hover:text-blue-800 p-1 rounded hover:bg-blue-50"
                          title="View Details"
                        >
                          <MdVisibility className="w-5 h-5" />
                        </button>
                        {!seller.isShadowBanned && (
                          <button
                            onClick={() => handleShadowBan(seller)}
                            className="text-orange-600 hover:text-orange-800 p-1 rounded hover:bg-orange-50"
                            title="Shadow Ban"
                          >
                            ⚠️
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(seller)}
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
            {sellers.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No sellers found
              </div>
            )}
          </div>
        </div>
      </div>

      {/* View Modal */}
      {showViewModal && selectedSeller && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Seller Details</h2>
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
                <p className="text-gray-900">{selectedSeller.name || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Email</label>
                <p className="text-gray-900">{selectedSeller.email || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Role</label>
                <p className="text-gray-900 capitalize">{selectedSeller.role || 'N/A'}</p>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-semibold text-gray-700">Products</label>
                  <p className="text-gray-900">{selectedSeller.productCount || 0}</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700">Pets</label>
                  <p className="text-gray-900">{selectedSeller.petCount || 0}</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700">Services</label>
                  <p className="text-gray-900">{selectedSeller.serviceCount || 0}</p>
                </div>
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700">Joined</label>
                <p className="text-gray-900">{new Date(selectedSeller.createdAt).toLocaleDateString()}</p>
              </div>

              {/* Products List */}
              {loadingDetails ? (
                <div className="text-center py-4">
                  <p className="text-gray-500">Loading details...</p>
                </div>
              ) : (
                <>
                  {sellerProducts.length > 0 && (
                    <div>
                      <label className="text-sm font-semibold text-gray-700 mb-2 block">Products ({sellerProducts.length})</label>
                      <div className="bg-gray-50 rounded-lg p-3 max-h-40 overflow-y-auto">
                        <ul className="space-y-1">
                          {sellerProducts.map((product) => (
                            <li key={product._id} className="text-sm text-gray-700">
                              • {product.name} {product.price && `- Rs ${product.price}`} {product.stock !== undefined && `(Stock: ${product.stock})`}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* Pets List */}
                  {sellerPets.length > 0 && (
                    <div>
                      <label className="text-sm font-semibold text-gray-700 mb-2 block">Pets ({sellerPets.length})</label>
                      <div className="bg-gray-50 rounded-lg p-3 max-h-40 overflow-y-auto">
                        <ul className="space-y-1">
                          {sellerPets.map((pet) => (
                            <li key={pet._id} className="text-sm text-gray-700">
                              • {pet.name || pet.petName} {pet.breed && `(${pet.breed})`} {pet.price && `- Rs ${pet.price}`}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* Services List */}
                  {sellerServices.length > 0 && (
                    <div>
                      <label className="text-sm font-semibold text-gray-700 mb-2 block">Services ({sellerServices.length})</label>
                      <div className="bg-gray-50 rounded-lg p-3 max-h-40 overflow-y-auto">
                        <ul className="space-y-1">
                          {sellerServices.map((service) => (
                            <li key={service._id} className="text-sm text-gray-700">
                              • {service.name} {service.price && `- Rs ${service.price}`} {service.location && `(${service.location})`}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {sellerProducts.length === 0 && sellerPets.length === 0 && sellerServices.length === 0 && (
                    <div className="text-center py-4 text-gray-500">
                      <p>No products, pets, or services found for this seller.</p>
                    </div>
                  )}
                </>
              )}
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

export default AdminSellers;

