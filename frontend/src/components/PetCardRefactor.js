import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function PetCardRefactor({ pet, onDelete, onAction, showManageOptions, isPreviousPet = false }) {
  const navigate = useNavigate();
  
  // Debug: Log props on mount
  React.useEffect(() => {
    console.log('[PetCardRefactor] Component mounted/re-rendered');
    console.log('[PetCardRefactor] Props received:', {
      petId: pet?._id,
      hasOnDelete: !!onDelete,
      onDeleteType: typeof onDelete,
      onDeleteValue: onDelete,
      showManageOptions,
      isPreviousPet
    });
    
    if (showManageOptions && !onDelete) {
      console.error('[PetCardRefactor] WARNING: showManageOptions is true but onDelete is missing!');
      console.error('[PetCardRefactor] Stack trace:', new Error().stack);
    }
  }, [pet?._id, onDelete, showManageOptions, isPreviousPet]);
  
  // Create a safe delete handler that always works - use ref to ensure latest onDelete
  const onDeleteRef = React.useRef(onDelete);
  React.useEffect(() => {
    onDeleteRef.current = onDelete;
  }, [onDelete]);
  
  const safeDeleteHandler = React.useCallback((petId) => {
    console.log('[PetCardRefactor] safeDeleteHandler called with:', petId);
    console.log('[PetCardRefactor] onDeleteRef.current:', onDeleteRef.current);
    console.log('[PetCardRefactor] onDeleteRef.current type:', typeof onDeleteRef.current);
    
    if (typeof onDeleteRef.current === 'function') {
      console.log('[PetCardRefactor] Calling onDeleteRef.current');
      onDeleteRef.current(petId);
    } else {
      console.error('[PetCardRefactor] onDelete is not available, cannot delete pet:', petId);
      alert('Delete functionality is not available. Please refresh the page.');
    }
  }, []);
  
  
  // Handle image URLs - ensure they work with both relative paths and full URLs
  const getImageUrl = () => {
    // Check if images exists and is an array with at least one item
    if (!pet.images || (Array.isArray(pet.images) && pet.images.length === 0)) {
      return '/no-image-placeholder.png';
    }
    
    // Get first image - handle both array and string formats
    let imgUrl = Array.isArray(pet.images) ? pet.images[0] : pet.images;
    
    // If no image URL, return placeholder
    if (!imgUrl || imgUrl === '') {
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
    // Don't navigate if in manage mode
    if (showManageOptions) return;
    e.stopPropagation();
    // Prevent clicks on previous/sold pets
    if (isPreviousPet) return;
    if (onAction) {
      onAction(pet);
    } else {
      navigate(`/pets/${pet._id}`);
    }
  };

  const handleBuyNow = (e) => {
    e.stopPropagation();
    if (showManageOptions) return;
    navigate(`/pets/${pet._id}`);
  };

  const handleDelete = (e) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('[PetCard] Delete button clicked!');
    console.log('[PetCard] Pet ID:', pet._id);
    console.log('[PetCard] onDelete function exists?', typeof onDelete === 'function');
    
    if (onDelete) {
      console.log('[PetCard] Calling onDelete with pet ID:', pet._id);
      onDelete(pet._id);
    } else {
      console.error('[PetCard] onDelete handler is missing or not a function!');
      console.error('[PetCard] onDelete value:', onDelete);
    }
  };

  return (
    <div 
      className={`relative group rounded-xl overflow-hidden shadow-2xl transition-all duration-300 ${
        isPreviousPet 
          ? 'cursor-default opacity-50' 
          : showManageOptions 
            ? 'cursor-default' 
            : 'cursor-pointer hover:shadow-[0_20px_50px_rgba(0,0,0,0.3)] hover:scale-[1.03]'
      }`}
      style={{ height: '300px' }}
      onClick={showManageOptions ? undefined : handleCardClick}
    >
      {/* Full background image */}
      <div className="absolute inset-0">
        <img 
          src={imageUrl} 
          alt={pet.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
          onError={(e) => {
            // Prevent infinite loops
            if (e.target.dataset.errorHandled === 'true') {
              e.target.src = '/no-image-placeholder.png';
              return;
            }
            
            // Try fallback URL if proxy doesn't work
            if (!imageUrl.startsWith('http://') && !imageUrl.startsWith('https://')) {
              e.target.dataset.errorHandled = 'true';
              e.target.src = fallbackUrl;
              e.target.onerror = () => {
                e.target.src = '/no-image-placeholder.png';
              };
            } else {
              e.target.dataset.errorHandled = 'true';
              e.target.src = '/no-image-placeholder.png';
            }
          }}
          loading="lazy"
        />
        {/* Dark gradient overlay for text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
      </div>

      {/* Pet name at the top */}
      <div className="absolute top-3 left-3 right-3">
        <h3 className="text-lg font-bold text-white line-clamp-1 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] [text-shadow:_2px_2px_4px_rgba(0,0,0,0.9)]">{pet.name}</h3>
        {pet.breed && (
          <p className="text-xs text-white mt-0.5 line-clamp-1 drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)] [text-shadow:_1px_1px_3px_rgba(0,0,0,0.9)]">{pet.breed}</p>
        )}
      </div>

      {/* Bottom overlay with price and Buy Now button */}
      <div 
        className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent"
        onClick={(e) => {
          // Stop propagation to prevent card click
          e.stopPropagation();
        }}
      >
        <div className="flex items-center justify-between">
          {/* Price on the left */}
          <div className="flex flex-col">
            {pet.price ? (
              <>
                <span className="text-xs text-white/80">Price</span>
                <span className="text-xl font-bold text-white drop-shadow-lg">Rs {pet.price}</span>
              </>
            ) : (
              <span className="text-sm font-semibold text-white drop-shadow-lg">
                {pet.type === 'adoption' ? 'For Adoption' : 'Contact Seller'}
              </span>
            )}
          </div>

          {/* Buy Now button on the right - hidden for previous pets */}
          {!isPreviousPet && (
            <>
              {!showManageOptions ? (
                <button
                  onClick={handleBuyNow}
                  className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white text-xs font-semibold rounded-lg shadow-lg transition-all duration-200 hover:shadow-xl hover:scale-105 active:scale-95"
                >
                  Buy Now
                </button>
              ) : (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('[PetCard] Delete button clicked!');
                    console.log('[PetCard] Pet ID:', pet._id);
                    console.log('[PetCard] onDelete prop:', onDelete);
                    console.log('[PetCard] onDelete type:', typeof onDelete);
                    console.log('[PetCard] showManageOptions:', showManageOptions);
                    
                    // Use safe handler
                    safeDeleteHandler(pet._id);
                  }}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('[PetCard] Delete button mouse down');
                  }}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg shadow-lg transition-all duration-200 hover:shadow-xl hover:scale-105 active:scale-95 z-50 relative"
                  style={{ pointerEvents: 'auto' }}
                >
                  Delete
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
