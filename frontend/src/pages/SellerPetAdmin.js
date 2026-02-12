import React, { useState, useEffect, useMemo, useCallback } from 'react';
import axios from 'axios';
import PetCardRefactor from '../components/PetCardRefactor';
import { useSocket } from '../contexts/SocketContext';

const SellerPetAdmin = () => {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  
  // Use useMemo to prevent re-creation on every render
  const user = useMemo(() => {
    try {
      const userData = localStorage.getItem('user');
      return userData ? JSON.parse(userData) : null;
    } catch (err) {
      return null;
    }
  }, []);
  
  const token = useMemo(() => localStorage.getItem('token'), []);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    breed: '',
    age: '',
    gender: 'Male', // Default value to avoid validation error
    type: 'sale', // Always 'sale' for sellers
    price: '',
    description: '',
    vaccinationStatus: 'No', // Default value
    images: []
  });

  // Form validation state
  const [formErrors, setFormErrors] = useState({});

  // Validate form
  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = 'Pet name is required';
    if (!formData.breed.trim()) errors.breed = 'Breed is required';
    if (!formData.age.trim()) errors.age = 'Age is required';
    if (!formData.gender) errors.gender = 'Gender is required';
    if (!formData.description.trim()) errors.description = 'Description is required';
    if (!formData.price) errors.price = 'Price is required';
    return errors;
  };

  useEffect(() => {
    if (!token) {
      setLoading(false);
      setError('No authentication token found');
      return;
    }
    
    const fetchMyPets = async () => {
      try {
        const res = await axios.get('/api/pets/seller/my-pets', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setPets(res.data);
      } catch (err) {
        setError('Failed to load your pets');
      } finally {
        setLoading(false);
      }
    };
    fetchMyPets();
  }, [token]);

  // Socket.io event handlers
  const { socket } = useSocket();
  const userId = useMemo(() => user?.id || user?._id, [user]);
  
  useEffect(() => {
    if (!socket || !userId) return;

    const handlePetCreated = (pet) => {
      const petListedBy = pet.listedBy?.toString ? pet.listedBy.toString() : String(pet.listedBy);
      const currentUserId = String(userId);
      if (petListedBy === currentUserId) {
        setPets(prev => [pet, ...prev]);
      }
    };

    const handlePetUpdated = (pet) => {
      const petListedBy = pet.listedBy?.toString ? pet.listedBy.toString() : String(pet.listedBy);
      const currentUserId = String(userId);
      if (petListedBy === currentUserId) {
        setPets(prev => prev.map(p => p._id === pet._id ? pet : p));
      }
    };

    const handlePetDeleted = ({ id }) => {
      const deletedIdStr = String(id);
      setPets(prev => {
        const filtered = prev.filter(p => String(p._id) !== deletedIdStr);
        return filtered;
      });
    };

    socket.on('pet-created', handlePetCreated);
    socket.on('pet-updated', handlePetUpdated);
    socket.on('pet-deleted', handlePetDeleted);

    return () => {
      socket.off('pet-created', handlePetCreated);
      socket.off('pet-updated', handlePetUpdated);
      socket.off('pet-deleted', handlePetDeleted);
    };
  }, [socket, userId]);

  // Delete handler - exactly matches product deletion pattern
  const handleDeletePet = useCallback(async (petId) => {
    if (!token) {
      alert('Authentication required. Please login again.');
      return;
    }
    
    if (!window.confirm('Delete this pet?')) {
      return;
    }
    
    try {
      const response = await axios.delete(`/api/pets/${petId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Remove pet from state immediately
      setPets(prevPets => {
        const filtered = prevPets.filter(p => {
          const petIdStr = String(p._id);
          const deleteIdStr = String(petId);
          return petIdStr !== deleteIdStr;
        });
        return filtered;
      });
      
      alert('Pet deleted successfully!');
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to delete pet';
      alert(`Error: ${errorMessage}`);
      
      // Re-fetch pets to ensure state is correct
      try {
        const res = await axios.get('/api/pets/seller/my-pets', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setPets(res.data);
      } catch (fetchErr) {
        console.error('Failed to re-fetch pets:', fetchErr);
      }
    }
  }, [token]);
  
  // Ensure handleDeletePet is always defined
  if (!handleDeletePet) {
    console.error('[SellerPetAdmin] handleDeletePet is undefined!');
  }

  const handleImageUpload = async (event) => {
    const files = Array.from(event.target.files);
    const formData = new FormData();
    files.forEach(file => formData.append('images', file));

    try {
      // Let axios set Content-Type (including boundary) automatically
      const res = await axios.post('/api/upload', formData, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      // Support both { urls: [] } and { imageUrl: '...' } responses from the server
      const data = res.data || {};
      let newUrls = [];
      if (Array.isArray(data.urls)) {
        newUrls = data.urls;
      } else if (data.imageUrl) {
        newUrls = [data.imageUrl];
      } else {
        throw new Error('Unexpected upload response');
      }

      setFormData(prev => ({
        ...prev,
        images: [...prev.images, ...newUrls]
      }));
    } catch (err) {
      console.error('Image upload failed', err?.response?.data || err.message);
      alert('Failed to upload images');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Normalize data before sending
      const normalizedData = {
        ...formData,
        gender: formData.gender.toLowerCase(),
        type: formData.type.toLowerCase()
      };
      
      const res = await axios.post('/api/pets', normalizedData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPets(prev => [res.data, ...prev]);
      setFormData({
        name: '',
        breed: '',
        age: '',
        gender: 'Male',
        type: 'sale',
        price: '',
        description: '',
        vaccinationStatus: 'No',
        images: []
      });
      setShowAddForm(false);
      alert('Pet listing created successfully!');
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to create pet listing';
      const details = err.response?.data?.details;
      
      if (details && details.length > 0) {
        const detailsText = details.map(d => `${d.field}: ${d.message}`).join('\n');
        alert(`${errorMessage}\n\n${detailsText}`);
      } else {
        alert(errorMessage);
      }
    }
  };

  if (loading) return <div className="p-8">Loading your pets...</div>;
  if (error) return <div className="p-8 text-red-600">{error}</div>;

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-extrabold text-yellow-900" style={{ fontFamily: "'Baloo 2', cursive" }}>My Pet Listings</h1>
        <button
          onClick={() => setShowAddForm(true)}
          className="px-4 py-2 bg-yellow-700 text-white rounded-lg hover:bg-yellow-800 transition"
        >
          Add New Pet
        </button>
      </div>

      {showAddForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowAddForm(false)}></div>
          <div className="relative bg-white rounded-xl shadow-lg max-w-2xl w-full p-6 mx-4 overflow-y-auto max-h-[90vh]">
            <h2 className="text-2xl font-bold text-yellow-900 mb-4" style={{ fontFamily: "'Baloo 2', cursive" }}>Add New Pet</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Pet Name"
                  value={formData.name}
                  onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="p-2 border rounded"
                  required
                />
                <input
                  type="text"
                  placeholder="Breed"
                  value={formData.breed}
                  onChange={e => setFormData(prev => ({ ...prev, breed: e.target.value }))}
                  className="p-2 border rounded"
                  required
                />
                <input
                  type="text"
                  placeholder="Age"
                  value={formData.age}
                  onChange={e => setFormData(prev => ({ ...prev, age: e.target.value }))}
                  className="p-2 border rounded"
                  required
                />
                <select
                  value={formData.gender}
                  onChange={e => setFormData(prev => ({ ...prev, gender: e.target.value }))}
                  className="p-2 border rounded"
                  required
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
                <input
                  type="number"
                  placeholder="Price"
                  value={formData.price}
                  onChange={e => setFormData(prev => ({ ...prev, price: e.target.value }))}
                  className="p-2 border rounded"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Vaccination Status</label>
                <select
                  value={formData.vaccinationStatus}
                  onChange={e => setFormData(prev => ({ ...prev, vaccinationStatus: e.target.value }))}
                  className="p-2 border rounded w-full"
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
              </div>
              <textarea
                placeholder="Description"
                value={formData.description}
                onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="p-2 border rounded w-full h-32"
                required
              />
              <div>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  className="mb-2"
                />
                {formData.images.length > 0 && (
                  <div className="flex gap-2 flex-wrap">
                    {formData.images.map((url, i) => (
                      <img key={i} src={url} alt={`Upload ${i + 1}`} className="w-20 h-20 object-cover rounded" />
                    ))}
                  </div>
                )}
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 border rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-yellow-700 text-white rounded"
                >
                  Create Listing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {pets.map((pet) => {
          const deleteHandler = (petId) => {
            console.log('[SellerPetAdmin] Delete handler called for pet:', petId);
            if (handleDeletePet && typeof handleDeletePet === 'function') {
              handleDeletePet(petId);
            } else {
              console.error('[SellerPetAdmin] handleDeletePet is not a function!', typeof handleDeletePet);
              alert('Delete functionality is not available. Please refresh the page.');
            }
          };
          
          return (
            <div key={pet._id}>
              <PetCardRefactor
                pet={pet}
                onDelete={deleteHandler}
                showManageOptions={true}
              />
            </div>
          );
        })}
      </div>

      {pets.length === 0 && (
        <div className="text-center py-8 text-gray-600">
          You haven't listed any pets yet.
        </div>
      )}
    </div>
  );
};

export default SellerPetAdmin;