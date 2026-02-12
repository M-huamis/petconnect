import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MdLocalHospital } from 'react-icons/md';

export default function VetCardRefactor({ vet, onBook, onOpenDetails }) {
  const navigate = useNavigate();
  const name = vet.user?.name || vet.name || 'Veterinarian';
  const profileImage = vet.profilePhoto || vet.profileImage || '/vet-placeholder.png';
  const location = vet.clinicAddress || vet.location || '—';
  const specialization = Array.isArray(vet.specialization)
    ? vet.specialization.join(' • ')
    : vet.specialty || 'General Veterinary Care';
  const ratingValue = vet.stats?.averageRating || vet.rating || vet.averageRating || vet.reviews?.avg || null;
  const ratingCount = vet.stats?.reviewCount || vet.reviewsCount || (Array.isArray(vet.reviews) ? vet.reviews.length : null);
  const experienceYears = vet.experienceYears ?? vet.profile?.experienceYears ?? null;
  const consultationFee = vet.consultationFee ?? vet.profile?.consultationFee ?? null;
  // Format working hours from workingDays and time slots or use existing workingHours
  const getWorkingHours = () => {
    // First check for existing workingHours string
    if (vet.workingHours && typeof vet.workingHours === 'string' && vet.workingHours.trim() !== '') {
      return vet.workingHours;
    }
    if (vet.timings && typeof vet.timings === 'string' && vet.timings.trim() !== '') {
      return vet.timings;
    }
    if (vet.profile?.workingHours && typeof vet.profile.workingHours === 'string' && vet.profile.workingHours.trim() !== '') {
      return vet.profile.workingHours;
    }
    
    // Try to format from workingDays if available
    if (vet.workingDays && Array.isArray(vet.workingDays) && vet.workingDays.length > 0) {
      // Format days as "Mon, Tue, Wed" etc.
      const dayAbbrevs = {
        'Monday': 'Mon',
        'Tuesday': 'Tue',
        'Wednesday': 'Wed',
        'Thursday': 'Thu',
        'Friday': 'Fri',
        'Saturday': 'Sat',
        'Sunday': 'Sun'
      };
      const formattedDays = vet.workingDays
        .map(day => dayAbbrevs[day] || day)
        .join(', ');
      return formattedDays;
    }
    
    return null;
  };
  
  const workingHours = getWorkingHours();
  const description = vet.profile?.bio || vet.bio || 'Providing compassionate care and preventative wellness to keep your pets healthy and happy.';

  const handlePrimaryAction = () => {
    if (onOpenDetails) {
      onOpenDetails(vet);
    } else {
      navigate(`/vet/${vet._id}`);
    }
  };

  return (
    <div className="relative overflow-hidden rounded-3xl border border-yellow-300 bg-white shadow-sm hover:shadow-lg hover:border-yellow-400 transition-all duration-300 flex flex-col">
      <div className="relative bg-gradient-to-br from-yellow-50 via-white to-yellow-100">
        <div className="flex items-center gap-4 p-5">
          <div className="flex-shrink-0">
            {vet.profilePhoto || vet.profileImage ? (
              <img
                src={profileImage}
                alt={name}
                className="h-20 w-20 rounded-2xl object-cover border-4 border-yellow-200 shadow-md"
              />
            ) : (
              <div className="h-20 w-20 rounded-2xl border-4 border-yellow-200 shadow-md bg-white flex items-center justify-center">
                <MdLocalHospital className="w-10 h-10 text-amber-700" />
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-xl font-extrabold text-yellow-900 mb-1">{name}</h3>
            <div className="text-sm text-yellow-700 mb-2">
              {specialization}
            </div>
            {consultationFee != null && (
              <div className="text-sm font-semibold text-green-700">
                PKR {Number(consultationFee).toLocaleString()}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="flex-1 p-5 space-y-3">
        <div className="bg-yellow-50 border border-yellow-100 rounded-xl px-4 py-3">
          <p className="text-sm leading-relaxed text-yellow-800">
            {description}
          </p>
        </div>
        {workingHours && (
          <div className="text-xs text-gray-600">
            <span className="font-semibold">Hours:</span> {workingHours}
          </div>
        )}
        {ratingValue ? (
          <div className="flex items-center gap-2 text-sm">
            <span className="font-semibold text-yellow-800">Rating:</span>
            <span className="text-yellow-600">
              {'★'.repeat(Math.round(ratingValue))}
              {'☆'.repeat(Math.max(0, 5 - Math.round(ratingValue)))}
            </span>
            <span className="text-gray-600">
              {Number(ratingValue).toFixed(1)}
              {ratingCount != null && ` (${ratingCount} review${ratingCount !== 1 ? 's' : ''})`}
            </span>
          </div>
        ) : (
          <div className="text-sm text-gray-500">Not rated yet</div>
        )}
      </div>
      <div className="px-5 pb-5 flex flex-col md:flex-row gap-2">
        <button
          onClick={handlePrimaryAction}
          className="flex-1 px-4 py-2 rounded-lg border border-yellow-200 text-sm font-semibold text-yellow-800 hover:bg-yellow-50 transition"
        >
          View Details
        </button>
        <button
          onClick={() => onBook && onBook(vet)}
          className="flex-1 px-4 py-2 rounded-lg bg-yellow-500 text-white text-sm font-semibold hover:bg-yellow-600 transition"
        >
          Book Appointment
        </button>
      </div>
    </div>
  );
}
