import React from 'react';
import PropTypes from 'prop-types';
import "./PetCard.css";

const PetCard = ({ pet, onRequestAdoption, loading = false, onDelete, isAdopted = false, showManage = false, onEdit }) => {
  const defaultImage = 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=400&q=60';

  // Check if this is an adoption pet (should not show price)
  const isAdoptionPet = pet.type === 'adoption';
  
  return (
    <div className={`bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-xl transform hover:-translate-y-1 ${isAdopted ? 'border-2 border-green-200' : ''}`}>
      <div className="aspect-w-16 aspect-h-12 relative">
        <img
          src={pet.images?.[0] || defaultImage}
          alt={pet.name}
          className="w-full h-44 object-cover"
        />
        <div className="absolute top-3 right-3">
          <span className={`
            px-3 py-1 rounded-full text-xs font-bold shadow-md
            ${pet.status === 'Available' || pet.status === 'available' ? 'bg-green-100 text-green-800' :
              pet.status === 'Pending' || pet.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
              pet.status === 'Adopted' || pet.status === 'adopted' || isAdopted ? 'bg-green-500 text-white' :
              'bg-gray-100 text-gray-800'}
          `}>
            {isAdopted ? '✓ Adopted' : (pet.status || (pet.type === "adoption" ? "Available" : "For Sale"))}
          </span>
        </div>
      </div>
      
      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-bold text-gray-900">{pet.name}</h3>
          {/* Only show price for sale pets, not adoption pets */}
          {!isAdoptionPet && pet.price && (
            <div className="text-sm font-medium">
              <span className="text-green-600">Rs {pet.price}</span>
            </div>
          )}
        </div>
        
        <div className="space-y-1.5 mb-3">
          <div className="flex items-center text-gray-700">
            <svg className="w-4 h-4 mr-1.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2v16z" />
            </svg>
            <span className="truncate text-sm">{pet.breed || 'N/A'}</span>
          </div>
          
          <div className="flex items-center text-gray-700">
            <svg className="w-4 h-4 mr-1.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <span className="text-sm">{pet.age} {typeof pet.age === 'number' ? 'years' : ''} | {pet.gender}</span>
          </div>

          {pet.vaccinationStatus && (
            <div className="flex items-center text-green-700">
              <svg className="w-4 h-4 mr-1.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-sm">{pet.vaccinationStatus}</span>
            </div>
          )}

          {pet.vaccinated && (
            <div className="flex items-center text-green-700">
              <svg className="w-4 h-4 mr-1.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-sm">Vaccinated</span>
            </div>
          )}
        </div>

        {pet.description && (
          <p className="text-gray-600 mb-3 line-clamp-2 text-xs">{pet.description}</p>
        )}

        {/* Show seller/creator name for lostfound entries */}
        {(pet.type === 'lostfound' || pet.type === 'adoption') && (pet.seller?.name || pet.listedBy?.name || pet.createdBy?.name) && (
          <div className="flex items-center text-gray-600 mb-3">
            <svg className="w-4 h-4 mr-1.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <span className="text-xs">
              <span className="font-semibold text-gray-700">
                {pet.type === 'lostfound' ? 'Posted by: ' : 'Seller: '}
              </span>
              <span className="text-gray-800">
                {pet.seller?.name || pet.listedBy?.name || pet.createdBy?.name || 'Unknown'}
              </span>
            </span>
          </div>
        )}

        {!isAdopted && (
          <div className="flex gap-2">
            {showManage ? (
              <>
                {onDelete && (
                  <button
                    onClick={() => onDelete(pet._id)}
                    className="flex-1 px-3 py-1.5 rounded-lg text-sm font-semibold bg-red-100 text-red-600 hover:bg-red-200 transition-colors"
                  >
                    Delete
                  </button>
                )}
              </>
            ) : (
              <>
                {onRequestAdoption ? (
                  <button
                    onClick={() => onRequestAdoption(pet._id)}
                    disabled={pet.status === 'Pending' || pet.status === 'pending' || pet.status === 'Resolved' || pet.status === 'resolved' || loading}
                    className={`
                      flex-1 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all duration-300
                      ${!pet.status || pet.status === 'Available' || pet.status === 'available' || pet.status === 'Open' || pet.status === 'open'
                        ? 'bg-yellow-500 hover:bg-yellow-600 text-white cursor-pointer'
                        : 'bg-gray-100 text-gray-400 cursor-not-allowed'}
                      ${loading ? 'opacity-75 cursor-wait' : ''}
                    `}
                  >
                    {loading ? 'Processing...' :
                      pet.status === 'Pending' || pet.status === 'pending' ? 'Request Pending' :
                      pet.status === 'Resolved' || pet.status === 'resolved' ? 'Resolved' :
                      pet.type === "adoption" ? "Adopt Now" : 
                      pet.type === "lostfound" ? "Contact" : "Contact"}
                  </button>
                ) : (
                  <button
                    disabled
                    className="flex-1 px-3 py-1.5 rounded-lg text-sm font-semibold bg-gray-100 text-gray-400 cursor-not-allowed"
                  >
                    Not Available
                  </button>
                )}
              </>
            )}
          </div>
        )}

        {isAdopted && (
          <div className="mt-3 pt-3 border-t border-green-100">
            <div className="flex items-center justify-center text-green-700">
              <svg className="w-5 h-5 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="font-semibold text-sm">Found Their Forever Home</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

PetCard.propTypes = {
  pet: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    images: PropTypes.arrayOf(PropTypes.string),
    breed: PropTypes.string,
    age: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    gender: PropTypes.string.isRequired,
    status: PropTypes.string,
    type: PropTypes.string,
    price: PropTypes.number,
    adoptionFee: PropTypes.number,
    vaccinationStatus: PropTypes.string,
    vaccinated: PropTypes.bool,
    description: PropTypes.string
  }).isRequired,
  onRequestAdoption: PropTypes.func,
  onDelete: PropTypes.func,
  onEdit: PropTypes.func,
  loading: PropTypes.bool,
  isAdopted: PropTypes.bool,
  showManage: PropTypes.bool
};

export default PetCard;
