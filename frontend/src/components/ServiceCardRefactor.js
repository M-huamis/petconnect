import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function ServiceCardRefactor({ service, onDelete, onAction, showManageOptions, isPreviousService = false }) {
  const navigate = useNavigate();
  
  // Handle image URLs - services might have images, provider avatar or default image
  const getImageUrl = () => {
    // First check if service has uploaded images
    if (service.images && Array.isArray(service.images) && service.images.length > 0) {
      let imgUrl = service.images[0];
      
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
    }
    if (service.provider?.avatar) {
      return service.provider.avatar;
    }
    if (service.image) {
      return service.image;
    }
    return '/service-placeholder.png';
  };

  const imageUrl = getImageUrl();
  const backendUrl = process.env.VITE_BACKEND_URL || 'http://localhost:5001';
  const fallbackUrl = imageUrl.startsWith('/uploads/') 
    ? `${backendUrl}${imageUrl}` 
    : `${backendUrl}/uploads/${imageUrl}`;
  
  const handleCardClick = (e) => {
    e.stopPropagation();
    if (showManageOptions) return;
    if (onAction) {
      onAction(service);
    } else {
      // Navigate to service detail or booking page
      navigate(`/services/${service._id}`);
    }
  };

  const handleBook = (e) => {
    e.stopPropagation();
    if (showManageOptions) return;
    if (onAction) {
      onAction(service);
    }
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    if (onDelete) onDelete(service._id);
  };

  return (
    <div 
      className={`relative group rounded-xl overflow-hidden shadow-2xl transition-all duration-300 hover:shadow-[0_20px_50px_rgba(0,0,0,0.3)] hover:scale-[1.03] ${
        showManageOptions ? 'cursor-default' : 'cursor-pointer'
      } ${isPreviousService ? 'opacity-50' : ''}`}
      style={{ height: '300px' }}
      onClick={handleCardClick}
    >
      {/* Full background image */}
      <div className="absolute inset-0">
        <img 
          src={imageUrl} 
          alt={service.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
          onError={(e) => {
            // Prevent infinite loops
            if (e.target.dataset.errorHandled === 'true') {
              e.target.src = '/service-placeholder.png';
              return;
            }
            
            // Try fallback URL if proxy doesn't work
            if (!imageUrl.startsWith('http://') && !imageUrl.startsWith('https://') && imageUrl !== '/service-placeholder.png') {
              e.target.dataset.errorHandled = 'true';
              e.target.src = fallbackUrl;
              e.target.onerror = () => {
                e.target.src = '/service-placeholder.png';
              };
            } else {
              e.target.dataset.errorHandled = 'true';
              e.target.src = '/service-placeholder.png';
            }
          }}
          loading="lazy"
        />
        {/* Dark gradient overlay for text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/40"></div>
      </div>

      {/* Service name at the top */}
      <div className="absolute top-3 left-3 right-3 z-10">
        <h3 className="text-lg font-bold text-white line-clamp-1" style={{ textShadow: '2px 2px 8px rgba(0,0,0,0.9), 0 0 10px rgba(0,0,0,0.8)' }}>{service.name}</h3>
        {service.location && (
          <p className="text-xs text-white mt-0.5 line-clamp-1" style={{ textShadow: '1px 1px 6px rgba(0,0,0,0.9), 0 0 8px rgba(0,0,0,0.7)' }}>{service.location}</p>
        )}
      </div>

      {/* Bottom overlay with price and action buttons */}
      <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/90 to-black/60 z-10">
        <div className="flex items-center justify-between">
          {/* Price and slots on the left */}
          <div className="flex flex-col flex-1 min-w-0">
            <span className="text-xs text-white" style={{ textShadow: '1px 1px 4px rgba(0,0,0,0.9)' }}>Price</span>
            <span className="text-xl font-bold text-white" style={{ textShadow: '2px 2px 8px rgba(0,0,0,0.9), 0 0 10px rgba(0,0,0,0.8)' }}>Rs {service.price?.toLocaleString() || '0'}</span>
            {/* Show available slots - only show number of slots */}
            <span className="text-xs text-white mt-0.5" style={{ textShadow: '1px 1px 4px rgba(0,0,0,0.9)' }}>
              {(() => {
                const availableSlots = service.availableSlots && Array.isArray(service.availableSlots) 
                  ? service.availableSlots 
                  : [];
                const slotCount = availableSlots.length;
                
                if (slotCount > 0) {
                  return `${slotCount} slot${slotCount !== 1 ? 's' : ''} available`;
                } else {
                  return showManageOptions ? '0 slots available' : 'Contact seller for availability';
                }
              })()}
            </span>
          </div>

          {/* Action buttons on the right - hidden for previous services */}
          {!isPreviousService && (
            <>
              {!showManageOptions ? (
                <button
                  onClick={handleBook}
                  className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white text-xs font-semibold rounded-lg shadow-lg transition-all duration-200 hover:shadow-xl hover:scale-105 active:scale-95"
                >
                  Book
                </button>
              ) : (
                <div className="flex gap-1.5">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      // Trigger edit via global handler set by parent
                      if (window.serviceEditHandler) {
                        window.serviceEditHandler(service);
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

