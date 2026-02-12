import React from 'react';
import { formatDateTime } from '../utils/vet/vetHelpers';

export default function VetProfileSheet({ open, onClose, vet, onBook }) {
  if (!open || !vet) return null;

  const name = vet.user?.name || vet.fullName || 'Veterinary Doctor';
  const specializationList = Array.isArray(vet.specialization) ? vet.specialization : (vet.specialty ? [vet.specialty] : []);
  const clinicName = vet.clinicName || vet.profile?.clinicName || 'Clinic';
  const clinicAddress = vet.clinicAddress || vet.location || '—';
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
      // Format days as "Monday, Tuesday, Wednesday" etc.
      const formattedDays = vet.workingDays.join(', ');
      return formattedDays;
    }
    
    return '—';
  };
  
  const workingHours = getWorkingHours();
  const services = vet.services || vet.profile?.services || [];
  const ratingValue = vet.stats?.averageRating || vet.rating || vet.averageRating || vet.reviews?.avg || 0;
  const ratingCount = vet.stats?.reviewCount || vet.reviewsCount || (Array.isArray(vet.reviews) ? vet.reviews.length : 0);
  const profileImage = vet.profilePhoto || vet.profileImage || vet.profile?.photo || '/vet-placeholder.png';
  const about = vet.profile?.bio || vet.bio || 'This veterinarian specialises in pet care and wellness.';
  const licenseNumber = vet.licenseNumber || vet.profile?.licenseNumber;

  const handleBook = () => {
    onClose?.();
    onBook?.(vet);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 animate-fade-in">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-2xl"
          aria-label="Close vet details"
        >
          &times;
        </button>
        <div className="p-6 md:p-8 space-y-6">
          <div className="flex items-start gap-5">
            <div className="flex-shrink-0">
              <img
                src={profileImage}
                alt={name}
                className="h-24 w-24 rounded-2xl object-cover border-4 border-yellow-200 shadow-sm"
              />
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-2xl md:text-3xl font-extrabold text-yellow-900">{name}</h2>
                  {specializationList.length > 0 && (
                    <p className="text-sm text-yellow-700 mt-1">
                      {specializationList.join(' • ')}
                    </p>
                  )}
                  <p className="text-sm text-gray-500 mt-1">{clinicName}</p>
                  <p className="text-sm text-gray-500">{clinicAddress}</p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-semibold text-yellow-800">
                    {'★'.repeat(Math.round(ratingValue))}{'☆'.repeat(Math.max(0, 5 - Math.round(ratingValue)))}
                  </div>
                  <div className="text-xs text-gray-500">
                    {ratingValue ? `${ratingValue.toFixed(1)} (${ratingCount})` : 'Not rated yet'}
                  </div>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {experienceYears != null && (
                  <span className="px-3 py-1 rounded-full bg-yellow-50 border border-yellow-200 text-xs font-semibold text-yellow-800">
                    {experienceYears}+ years experience
                  </span>
                )}
                {consultationFee != null && (
                  <span className="px-3 py-1 rounded-full bg-green-50 border border-green-200 text-xs font-semibold text-green-700">
                    Consultation Fee: PKR {Number(consultationFee).toLocaleString()}
                  </span>
                )}
                {licenseNumber && (
                  <span className="px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-700">
                    License #{licenseNumber}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="text-sm font-semibold text-yellow-800 uppercase tracking-wide mb-2">
                About
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">{about}</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-yellow-800 uppercase tracking-wide mb-2">
                Working Hours
              </h3>
              <div className="text-sm text-gray-600">
                {workingHours}
              </div>
            </div>
          </div>

          {Array.isArray(services) && services.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-yellow-800 uppercase tracking-wide mb-2">
                Services
              </h3>
              <div className="flex flex-wrap gap-2">
                {services.map((service, index) => (
                  <span
                    key={`${service}-${index}`}
                    className="px-3 py-1 rounded-full bg-yellow-100 border border-yellow-200 text-xs font-semibold text-yellow-800"
                  >
                    {service}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="text-xs text-gray-400">
              Last updated: {formatDateTime(vet.updatedAt || vet.createdAt || new Date(), { timeStyle: 'short' })}
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleBook}
                className="px-4 py-2 rounded-lg bg-yellow-500 text-white text-sm font-semibold hover:bg-yellow-600 transition"
              >
                Book Consultation
              </button>
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-lg border border-yellow-200 text-sm font-semibold text-yellow-800 hover:bg-yellow-50 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

