import React from 'react';

const ItemDisplaySection = ({ item, isService, isProduct, isLostFound }) => {
  if (!item) return null;

  return (
    <div className="bg-white rounded-xl shadow-md p-6 mb-6">
      <div className="flex items-start gap-4">
        {item.images && item.images.length > 0 && (
          <img
            src={Array.isArray(item.images) ? item.images[0] : item.images}
            alt={item.name || item.petName || 'Item'}
            className="w-24 h-24 object-cover rounded-lg border border-gray-200"
          />
        )}
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-yellow-900 mb-2">
            {isService ? 'Service Booking' : isProduct ? 'Product Inquiry' : isLostFound ? 'Lost & Found Inquiry' : 'Pet Inquiry'}
          </h2>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">
            {item.name || item.petName || 'N/A'}
          </h3>
          {(item.breed || item.category) && (
            <p className="text-gray-600 mb-1">
              {isProduct ? `Category: ${item.category || 'N/A'}` : `Breed: ${item.breed || 'N/A'}`}
            </p>
          )}
          {item.price && (
            <p className="text-lg font-bold text-green-600">
              Price: Rs {item.price.toLocaleString()}
            </p>
          )}
          {item.description && (
            <p className="text-gray-700 mt-2 text-sm">{item.description}</p>
          )}
          {isService && item.location && (
            <p className="text-gray-600 mt-2 text-sm">
              <span className="font-medium">Location:</span> {item.location}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ItemDisplaySection;


