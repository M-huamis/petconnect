import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../contexts/CartContext';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [addedToCart, setAddedToCart] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await axios.get(`/api/products/${id}`);
        setProduct(res.data);
      } catch (err) {
        setError('Failed to load product details');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const getImageUrl = (imgUrl) => {
    if (!imgUrl) return '/no-image-placeholder.png';
    if (imgUrl.startsWith('http://') || imgUrl.startsWith('https://')) {
      return imgUrl;
    }
    if (!imgUrl.startsWith('/uploads/')) {
      imgUrl = imgUrl.startsWith('uploads/') ? `/${imgUrl}` : `/uploads/${imgUrl}`;
    }
    return imgUrl;
  };

  const handleAddToCart = () => {
    if (!product) return;
    
    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    // Add product to cart
    const productForCart = {
      _id: product._id,
      name: product.name,
      price: product.price || 0,
      type: 'product',
      stock: product.stock || 0,
      product: product
    };
    
    addToCart(productForCart);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 3000);
  };

  const handleContactSeller = () => {
    const sellerEmail = product?.seller?.email;
    const subject = `Interest in ${product?.name || 'Product'}`;
    const body = `Hello,\n\nI am interested in ${product?.name || 'your product'} listed on PetConnect.\n\n` +
                 `${product?.price ? `Price: Rs ${product.price.toLocaleString()}\n` : ''}` +
                 `${product?.category ? `Category: ${product.category}\n` : ''}` +
                 `${product?.species ? `Species: ${product.species}\n` : ''}` +
                 `${product?.stock !== undefined ? `Stock: ${product.stock}\n` : ''}` +
                 `\nCould you please provide more information?\n\nThank you!`;
    
    if (sellerEmail) {
      window.location.href = `mailto:${sellerEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    } else {
      window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#FAF9F6' }}>
        <div className="text-xl text-yellow-900">Loading product details...</div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#FAF9F6' }}>
        <div className="text-xl text-red-600">{error || 'Product not found'}</div>
      </div>
    );
  }

  // Handle images - could be array, comma-separated string, or single string
  let images = [];
  if (Array.isArray(product.images)) {
    images = product.images.filter(img => img && img.trim() !== '');
  } else if (typeof product.images === 'string') {
    // Check if it's comma-separated
    const imgParts = product.images.split(',').map(s => s.trim()).filter(Boolean);
    images = imgParts.length > 0 ? imgParts : [product.images];
  }
  const mainImage = images[selectedImageIndex] || images[0];

  return (
    <div style={{ background: '#FAF9F6', minHeight: '100vh' }}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        {/* Back button */}
        <button
          onClick={() => navigate(-1)}
          className="mb-3 flex items-center gap-1.5 text-yellow-700 hover:text-yellow-800 transition-colors text-xs font-medium"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Store
        </button>

        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="p-3">
            {/* Main Grid Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {/* Left Column - Image */}
              <div className="space-y-2">
                {/* Main Image */}
                <div className="relative aspect-square rounded-lg overflow-hidden bg-gray-100 shadow-sm">
                  <img
                    src={getImageUrl(mainImage)}
                    alt={product.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      // Prevent infinite loops
                      if (e.target.dataset.errorHandled === 'true') {
                        e.target.src = '/no-image-placeholder.png';
                        return;
                      }
                      
                      const backendUrl = process.env.VITE_BACKEND_URL || 'http://localhost:5001';
                      const fallbackSrc = mainImage?.startsWith('/uploads/')
                        ? `${backendUrl}${mainImage}`
                        : `${backendUrl}/uploads/${mainImage}`;
                      e.target.dataset.errorHandled = 'true';
                      e.target.src = fallbackSrc;
                      e.target.onerror = () => {
                        e.target.src = '/no-image-placeholder.png';
                      };
                    }}
                    loading="lazy"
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
                          alt={`${product.name} ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Column - Details */}
              <div className="flex flex-col">
                {/* Name, Category, and Price on Same Line */}
                <div className="mb-2">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 mb-1">
                    <div className="flex-1">
                      <h1 className="text-lg lg:text-xl font-bold text-gray-900">{product.name}</h1>
                      {product.category && (
                        <p className="text-xs text-gray-600 mt-0.5">{product.category}</p>
                      )}
                      {product.species && (
                        <p className="text-xs text-gray-600 mt-0.5">Species: {product.species}</p>
                      )}
                    </div>
                    {product.price ? (
                      <div className="text-lg lg:text-xl font-bold text-yellow-700 whitespace-nowrap">
                        Rs {product.price.toLocaleString()}
                      </div>
                    ) : (
                      <div className="text-base lg:text-lg font-semibold text-yellow-700 whitespace-nowrap">
                        Contact for Price
                      </div>
                    )}
                  </div>
                </div>

                {/* Product Attributes */}
                <div className="mb-2">
                  <div className="grid grid-cols-2 gap-2">
                    {product.stock !== undefined && (
                      <div className="bg-gray-50 p-1.5 rounded-md">
                        <div className="text-[9px] text-gray-500 mb-0.5">Stock</div>
                        <div className="text-[11px] font-semibold text-gray-900">{product.stock} available</div>
                      </div>
                    )}
                    {product.category && (
                      <div className="bg-gray-50 p-1.5 rounded-md">
                        <div className="text-[9px] text-gray-500 mb-0.5">Category</div>
                        <div className="text-[11px] font-semibold text-gray-900 capitalize">{product.category}</div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Description */}
                {product.description && (
                  <div className="mb-2">
                    <h3 className="text-[11px] font-semibold text-gray-700 mb-1">Description</h3>
                    <p className="text-[11px] text-gray-700 leading-relaxed bg-gray-50 p-1.5 rounded-md">{product.description}</p>
                  </div>
                )}

                {/* Seller Contact Information */}
                {product.seller && (
                  <div className="mb-2 bg-yellow-50 border border-yellow-200 rounded-lg p-2">
                    <h3 className="text-[11px] font-semibold text-gray-900 mb-1.5">Seller Contact</h3>
                    <div className="space-y-1">
                      {product.seller?.name && (
                        <div>
                          <div className="text-[9px] text-gray-600 mb-0.5">Name</div>
                          <div className="text-[11px] font-medium text-gray-900">
                            {product.seller.name || 'Seller'}
                          </div>
                        </div>
                      )}
                      {product.seller?.email && (
                        <div>
                          <div className="text-[9px] text-gray-600 mb-0.5">Email</div>
                          <a 
                            href={`mailto:${product.seller.email}`} 
                            className="text-[11px] text-blue-600 hover:text-blue-800 font-medium inline-flex items-center gap-1 break-all"
                          >
                            <svg className="w-2.5 h-2.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                            <span className="break-all">{product.seller.email}</span>
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Add to Cart Success Message */}
                {addedToCart && (
                  <div className="mb-2 p-1.5 bg-green-100 border border-green-400 text-green-700 rounded-md text-[11px]">
                    ✓ Added to cart successfully!
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons - Centered Below Both Sections */}
            <div className="mt-3 pt-3 border-t border-gray-200">
              <div className="flex gap-2 max-w-md mx-auto">
                <button
                  onClick={handleAddToCart}
                  className="flex-1 py-2 px-4 rounded-lg font-semibold text-sm transition-all duration-200 shadow-sm hover:shadow-md bg-yellow-600 hover:bg-yellow-700 text-white"
                >
                  Add to Cart
                </button>
                <button
                  onClick={handleContactSeller}
                  className="flex-1 py-2 px-4 rounded-lg font-semibold text-sm bg-white border border-yellow-600 text-yellow-700 hover:bg-yellow-50 transition-all duration-200"
                >
                  Contact Seller
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;

