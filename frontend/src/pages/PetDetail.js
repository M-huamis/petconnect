import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../contexts/CartContext';

const PetDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [pet, setPet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [addedToCart, setAddedToCart] = useState(false);

  useEffect(() => {
    const fetchPet = async () => {
      try {
        const res = await axios.get(`/api/pets/${id}`);
        setPet(res.data);
      } catch (err) {
        setError('Failed to load pet details');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPet();
  }, [id]);

  const getImageUrl = (imgUrl) => {
    if (!imgUrl) return 'https://placehold.co/600x600?text=No+Image';
    if (imgUrl.startsWith('http://') || imgUrl.startsWith('https://')) {
      return imgUrl;
    }
    if (!imgUrl.startsWith('/uploads/')) {
      imgUrl = imgUrl.startsWith('uploads/') ? `/${imgUrl}` : `/uploads/${imgUrl}`;
    }
    return imgUrl;
  };

  const handleAddToCart = () => {
    if (!pet) return;
    
    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    // Add pet to cart (extending cart to support pets)
    const petForCart = {
      _id: pet._id,
      name: pet.name,
      price: pet.price || 0,
      type: 'pet',
      pet: pet
    };
    
    addToCart(petForCart);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 3000);
  };

  const handleContactSeller = () => {
    const sellerEmail = pet?.sellerEmail || pet?.listedBy?.email || pet?.seller?.email;
    const subject = `Interest in ${pet?.name || 'Pet'}`;
    const body = `Hello,\n\nI am interested in ${pet?.name || 'your pet'} (${pet?.breed || 'Pet'}) listed on PetConnect.\n\n` +
                 `${pet?.price ? `Price: Rs ${pet.price.toLocaleString()}\n` : ''}` +
                 `${pet?.age ? `Age: ${pet.age} years\n` : ''}` +
                 `${pet?.gender ? `Gender: ${pet.gender}\n` : ''}` +
                 `\nCould you please provide more information?\n\nThank you!`;
    
    if (sellerEmail) {
      window.location.href = `mailto:${sellerEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    } else {
      window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }
  };

  const handleRequestToBuy = () => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    // Navigate to delivery details form
    navigate('/delivery-details', { state: { pet } });
  };

  const handleRequestToAdopt = () => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    // Navigate to delivery details form (same form works for both adoption and sale)
    navigate('/delivery-details', { state: { pet } });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#FAF9F6' }}>
        <div className="text-xl text-yellow-900">Loading pet details...</div>
      </div>
    );
  }

  if (error || !pet) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#FAF9F6' }}>
        <div className="text-xl text-red-600">{error || 'Pet not found'}</div>
      </div>
    );
  }

  const images = Array.isArray(pet.images) ? pet.images : (pet.images ? [pet.images] : []);
  const mainImage = images[selectedImageIndex] || images[0];

  return (
    <div style={{ background: '#FAF9F6', minHeight: '100vh' }}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="mb-3 flex items-center gap-1.5 text-yellow-700 hover:text-yellow-800 transition-colors text-xs font-medium"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Pets
        </button>

        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="p-4">
            {/* Main Grid Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Left Column - Image */}
              <div className="space-y-2">
                {/* Main Image */}
                <div className="relative aspect-square rounded-lg overflow-hidden bg-gray-100 shadow-sm">
                  <img
                    src={getImageUrl(mainImage)}
                    alt={pet.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const backendUrl = process.env.VITE_BACKEND_URL || 'http://localhost:5001';
                      const fallbackSrc = mainImage?.startsWith('/uploads/')
                        ? `${backendUrl}${mainImage}`
                        : `${backendUrl}/uploads/${mainImage}`;
                      e.target.src = fallbackSrc;
                      e.target.onerror = () => {
                        e.target.src = '/no-image-placeholder.png';
                      };
                    }}
                  />
                </div>

                {/* Thumbnail Gallery */}
                {images.length > 1 && (
                  <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {images.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedImageIndex(idx)}
                        className={`flex-shrink-0 w-12 h-12 rounded-md overflow-hidden border-2 transition-all ${
                          selectedImageIndex === idx
                            ? 'border-yellow-600 ring-1 ring-yellow-300 shadow-sm'
                            : 'border-gray-200 hover:border-yellow-400'
                        }`}
                      >
                        <img
                          src={getImageUrl(img)}
                          alt={`${pet.name} ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Column - Details */}
              <div className="flex flex-col">
                {/* Name, Breed, and Price on Same Line */}
                <div className="mb-3">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1.5 mb-1.5">
                    <div className="flex-1">
                      <h1 className="text-xl lg:text-2xl font-bold text-gray-900">{pet.name}</h1>
                      {pet.breed && (
                        <p className="text-sm text-gray-600 mt-0.5">{pet.breed}</p>
                      )}
                    </div>
                    {pet.price ? (
                      <div className="text-xl lg:text-2xl font-bold text-yellow-700 whitespace-nowrap">
                        Rs {pet.price.toLocaleString()}
                      </div>
                    ) : (
                      <div className="text-lg lg:text-xl font-semibold text-yellow-700 whitespace-nowrap">
                        {pet.type === 'adoption' ? 'For Adoption' : 'Contact for Price'}
                      </div>
                    )}
                  </div>
                </div>

                {/* Pet Attributes */}
                <div className="mb-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-gray-50 p-2 rounded-md">
                      <div className="text-[10px] text-gray-500 mb-0.5">Age</div>
                      <div className="text-xs font-semibold text-gray-900">{pet.age ? `${pet.age} years` : 'N/A'}</div>
                    </div>
                    <div className="bg-gray-50 p-2 rounded-md">
                      <div className="text-[10px] text-gray-500 mb-0.5">Gender</div>
                      <div className="text-xs font-semibold text-gray-900 capitalize">{pet.gender || 'N/A'}</div>
                    </div>
                    {pet.vaccinationStatus && (
                      <div className="bg-gray-50 p-2 rounded-md">
                        <div className="text-[10px] text-gray-500 mb-0.5">Vaccination</div>
                        <div className="text-xs font-semibold text-gray-900">{pet.vaccinationStatus}</div>
                      </div>
                    )}
                    <div className="bg-gray-50 p-2 rounded-md">
                      <div className="text-[10px] text-gray-500 mb-0.5">Type</div>
                      <div className="text-xs font-semibold text-gray-900">
                        {pet.type === 'sale' ? 'For Sale' : 'For Adoption'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Description */}
                {pet.description && (
                  <div className="mb-3">
                    <h3 className="text-xs font-semibold text-gray-700 mb-1.5">Description</h3>
                    <p className="text-xs text-gray-700 leading-relaxed bg-gray-50 p-2 rounded-md">{pet.description}</p>
                  </div>
                )}

                {/* Seller Contact Information */}
                <div className="mb-3 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                  <h3 className="text-xs font-semibold text-gray-900 mb-2">Seller Contact</h3>
                  <div className="space-y-1.5">
                    {(pet.listedBy?.name || pet.seller?.name) && (
                      <div>
                        <div className="text-[10px] text-gray-600 mb-0.5">Name</div>
                        <div className="text-xs font-medium text-gray-900">
                          {pet.listedBy?.name || pet.seller?.name || 'Seller'}
                        </div>
                      </div>
                    )}
                    {pet.location && (
                      <div>
                        <div className="text-[10px] text-gray-600 mb-0.5">Address</div>
                        <div className="text-xs text-gray-800">{pet.location}</div>
                      </div>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {pet.contact && (
                        <div>
                          <div className="text-[10px] text-gray-600 mb-0.5">Mobile</div>
                          <a 
                            href={`tel:${pet.contact}`} 
                            className="text-xs text-blue-600 hover:text-blue-800 font-medium inline-flex items-center gap-1"
                          >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                            </svg>
                            {pet.contact}
                          </a>
                        </div>
                      )}
                      {(pet.sellerEmail || pet.listedBy?.email || pet.seller?.email) && (
                        <div>
                          <div className="text-[10px] text-gray-600 mb-0.5">Email</div>
                          <a 
                            href={`mailto:${pet.sellerEmail || pet.listedBy?.email || pet.seller?.email}`} 
                            className="text-xs text-blue-600 hover:text-blue-800 font-medium inline-flex items-center gap-1 break-all"
                          >
                            <svg className="w-3 h-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                            <span className="break-all">{pet.sellerEmail || pet.listedBy?.email || pet.seller?.email}</span>
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

                          {/* Action Buttons - Centered Below Both Sections */}
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex flex-col sm:flex-row gap-2 max-w-xl mx-auto">
                {pet.type === 'adoption' ? (
                  <>
                    <button
                      onClick={handleRequestToAdopt}
                      className="flex-1 py-2 px-4 rounded-lg font-semibold text-sm transition-all duration-200 shadow-sm hover:shadow-md bg-yellow-600 hover:bg-yellow-700 text-white"
                    >
                      Request to Adopt
                    </button>
                    <button
                      onClick={handleContactSeller}
                      className="flex-1 py-2 px-4 rounded-lg font-semibold text-sm bg-white border border-yellow-600 text-yellow-700 hover:bg-yellow-50 transition-all duration-200"
                    >
                      Contact Seller
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={handleRequestToBuy}
                      className="flex-1 py-2 px-4 rounded-lg font-semibold text-sm transition-all duration-200 shadow-sm hover:shadow-md bg-yellow-600 hover:bg-yellow-700 text-white"
                    >
                      Request to Buy
                    </button>
                    <button
                      onClick={handleContactSeller}
                      className="flex-1 py-2 px-4 rounded-lg font-semibold text-sm bg-white border border-yellow-600 text-yellow-700 hover:bg-yellow-50 transition-all duration-200"
                    >
                      Contact Seller
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PetDetail;
