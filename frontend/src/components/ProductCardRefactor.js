import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function ProductCardRefactor({ product, onDelete, onAction, showManageOptions, isPreviousProduct = false }) {
  const navigate = useNavigate();
  
  // Handle image URLs - ensure they work with both relative paths and full URLs
  const getImageUrl = () => {
    // Check if images exists
    if (!product.images) {
      return '/no-image-placeholder.png';
    }
    
    // Handle different image formats: array, string (comma-separated), or single string
    let imgUrl = null;
    
    if (Array.isArray(product.images)) {
      // If it's an array, get the first non-empty image
      imgUrl = product.images.find(img => img && img.trim() !== '');
    } else if (typeof product.images === 'string') {
      // If it's a string, check if it's comma-separated
      const imgParts = product.images.split(',').map(s => s.trim()).filter(Boolean);
      imgUrl = imgParts.length > 0 ? imgParts[0] : product.images;
    }
    
    // If no image URL found, return placeholder
    if (!imgUrl || imgUrl === '' || imgUrl === 'null' || imgUrl === 'undefined') {
      return '/no-image-placeholder.png';
    }
    
    // Convert to string and clean up
    imgUrl = String(imgUrl).trim();
    
    // If it's already a full URL, use it as is
    if (imgUrl.startsWith('http://') || imgUrl.startsWith('https://')) {
      return imgUrl;
    }
    
    // Ensure it starts with /uploads/
    if (!imgUrl.startsWith('/uploads/')) {
      imgUrl = imgUrl.startsWith('uploads/') ? `/${imgUrl}` : `/uploads/${imgUrl}`;
    }
    
    return imgUrl;
  };

  const imageUrl = getImageUrl();
  const backendUrl = process.env.VITE_BACKEND_URL || 'http://localhost:5001';
  const fallbackUrl = imageUrl.startsWith('/uploads/') 
    ? `${backendUrl}${imageUrl}` 
    : `${backendUrl}/uploads/${imageUrl}`;
  
  const handleCardClick = (e) => {
    e.stopPropagation();
    if (showManageOptions) return;
    // Navigate to product detail page
    navigate(`/products/${product._id}`);
  };

  const handleBuyNow = (e) => {
    e.stopPropagation();
    if (showManageOptions) return;
    // Navigate to product detail page
    navigate(`/products/${product._id}`);
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    if (onDelete) onDelete(product._id);
  };


  return (
    <div 
      className={`relative group rounded-xl overflow-hidden shadow-2xl transition-all duration-300 hover:shadow-[0_20px_50px_rgba(0,0,0,0.3)] hover:scale-[1.03] ${
        showManageOptions ? 'cursor-default' : 'cursor-pointer'
      }`}
      style={{ height: '300px' }}
      onClick={handleCardClick}
    >
      {/* Full background image */}
      <div className="absolute inset-0">
        <img 
          src={imageUrl} 
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
          onError={(e) => {
            // Prevent infinite loops
            if (e.target.dataset.errorHandled === 'true') {
              e.target.src = '/no-image-placeholder.png';
              return;
            }
            
            // Try fallback URL if proxy doesn't work
            if (!imageUrl.startsWith('http://') && !imageUrl.startsWith('https://')) {
              // Only try fallback if we haven't already tried it
              if (e.target.src !== fallbackUrl) {
                e.target.dataset.errorHandled = 'true';
                e.target.src = fallbackUrl;
              } else {
                // If fallback also failed, use placeholder
                e.target.src = '/no-image-placeholder.png';
              }
            } else {
              // Full URL failed, use placeholder
              e.target.dataset.errorHandled = 'true';
              e.target.src = '/no-image-placeholder.png';
            }
          }}
          loading="lazy"
        />
        {/* Dark gradient overlay for text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
      </div>

      {/* Product name at the top */}
      <div className="absolute top-3 left-3 right-3">
        <h3 className="text-lg font-bold text-white line-clamp-1 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] [text-shadow:_2px_2px_4px_rgba(0,0,0,0.9)]">{product.name}</h3>
        {product.category && (
          <p className="text-xs text-white mt-0.5 line-clamp-1 drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)] [text-shadow:_1px_1px_3px_rgba(0,0,0,0.9)]">{product.category}</p>
        )}
        {product.species && (
          <p className="text-[11px] text-white mt-0.5 line-clamp-1 drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)] [text-shadow:_1px_1px_3px_rgba(0,0,0,0.9)]">
            {product.species}
          </p>
        )}
      </div>

      {/* Bottom overlay with price and action buttons */}
      <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
        <div className="flex items-center justify-between">
          {/* Price and stock on the left */}
          <div className="flex flex-col">
            <span className="text-xs text-white/80">Price</span>
            <span className="text-xl font-bold text-white drop-shadow-lg">Rs {product.price?.toLocaleString() || '0'}</span>
            {product.stock !== undefined && (
              <span className="text-xs text-white/70 mt-0.5">Stock: {product.stock}</span>
            )}
          </div>

          {/* Action buttons on the right - hidden for previous products */}
          {!isPreviousProduct && (
            <>
              {!showManageOptions ? (
                <button
                  onClick={handleBuyNow}
                  className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white text-xs font-semibold rounded-lg shadow-lg transition-all duration-200 hover:shadow-xl hover:scale-105 active:scale-95"
                >
                  Buy Now
                </button>
              ) : (
                <div className="flex gap-1.5">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      // Trigger edit via global handler set by parent
                      if (window.productEditHandler) {
                        window.productEditHandler(product);
                      }
                    }}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-lg transition-all duration-200 hover:shadow-xl hover:scale-105 active:scale-95"
                  >
                    Edit
                  </button>
                  <button
                    onClick={handleDelete}
                    className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg shadow-lg transition-all duration-200 hover:shadow-xl hover:scale-105 active:scale-95"
                  >
                    Delete
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

