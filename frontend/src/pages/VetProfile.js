import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { MdLocalHospital } from 'react-icons/md';

export default function VetProfile() {
  const { id } = useParams();
  const [vet, setVet] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [vetRes, reviewsRes] = await Promise.all([
          fetch(`/api/vets/${id}`),
          fetch(`/api/vets/${id}/reviews`)
        ]);
        
        if (vetRes.ok) {
          const vetData = await vetRes.json();
          setVet(vetData);
        }
        
        if (reviewsRes.ok) {
          const reviewsData = await reviewsRes.json();
          setReviews(Array.isArray(reviewsData) ? reviewsData : []);
        }
      } catch (err) {
        console.error('Error fetching vet data:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [id]);

  if (loading) return <div className="text-center py-10">Loading...</div>;
  if (!vet) return <div className="text-center py-10 text-red-600">Vet not found.</div>;

  return (
    <div className="max-w-3xl mx-auto py-10 px-4">
      <div className="theme-card rounded-2xl shadow-lg p-8 flex flex-col md:flex-row gap-8">
        <div className="w-32 h-32 rounded-full border-2 border-amber-200 bg-white flex items-center justify-center self-center flex-shrink-0">
          {vet.profilePhoto ? (
            <img src={vet.profilePhoto} alt={vet.fullName} className="w-full h-full rounded-full object-cover" />
          ) : (
            <MdLocalHospital className="w-16 h-16 text-amber-700" />
          )}
        </div>
        <div className="flex-1">
          <div className="text-2xl font-bold text-yellow-900 mb-1">{vet.fullName}</div>
          <div className="text-yellow-800/90 mb-2">{vet.specialization && vet.specialization.join(', ')}</div>
          <div className="mb-2"><span className="font-semibold">Clinic:</span> {vet.clinicName}</div>
          <div className="mb-2"><span className="font-semibold">Address:</span> {vet.clinicAddress}</div>
          <div className="mb-2"><span className="font-semibold">Contact:</span> {vet.clinicContact}</div>
          <div className="mb-2"><span className="font-semibold">Consultation Fee:</span> ${vet.consultationFee}</div>
          <div className="mb-2"><span className="font-semibold">Working Days:</span> {vet.workingDays && vet.workingDays.join(', ')}</div>
          <div className="mb-2"><span className="font-semibold">Working Hours:</span> {vet.workingHours}</div>
          <div className="mb-2"><span className="font-semibold">Max Bookings/Day:</span> {vet.maxBookingsPerDay}</div>
          <div className="mb-2"><span className="font-semibold">Emergency Booking:</span> {vet.emergencyBooking ? 'Yes' : 'No'}</div>
          <div className="mb-2"><span className="font-semibold">Consultation Types:</span> {vet.consultationTypes && vet.consultationTypes.join(', ')}</div>
          <div className="mb-2"><span className="font-semibold">Services:</span> {vet.services && vet.services.join(', ')}</div>
          <div className="mb-2"><span className="font-semibold">Degree:</span> {vet.degree} ({vet.graduationYear})</div>
          <div className="mb-2"><span className="font-semibold">University:</span> {vet.university}</div>
          <div className="mb-2"><span className="font-semibold">Experience:</span> {vet.experienceYears} years</div>
          <div className="mb-2"><span className="font-semibold">License Number:</span> {vet.licenseNumber}</div>
          {vet.clinicMapLink && <div className="mb-2"><a href={vet.clinicMapLink} target="_blank" rel="noopener noreferrer" className="animal-btn px-4 py-1 bg-blue-200 text-blue-900">View on Map</a></div>}
          
          {/* Rating Display */}
          <div className="mt-4 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
            <div className="font-semibold text-yellow-900 mb-2">Average Rating</div>
            {vet.stats?.averageRating ? (
              <div className="flex items-center gap-2">
                <div className="text-2xl text-yellow-600">
                  {'★'.repeat(Math.round(vet.stats.averageRating))}
                  {'☆'.repeat(Math.max(0, 5 - Math.round(vet.stats.averageRating)))}
                </div>
                <div className="text-lg font-bold text-yellow-800">
                  {Number(vet.stats.averageRating).toFixed(1)}
                </div>
                {vet.stats.reviewCount > 0 && (
                  <div className="text-sm text-gray-600">
                    ({vet.stats.reviewCount} review{vet.stats.reviewCount !== 1 ? 's' : ''})
                  </div>
                )}
              </div>
            ) : (
              <div className="text-gray-600">Not rated yet</div>
            )}
          </div>
        </div>
      </div>
      {/* Reviews */}
      <div className="mt-8">
        <h2 className="text-xl font-bold mb-3 text-yellow-900">Reviews & Ratings</h2>
        {reviews.length > 0 ? (
          <div className="space-y-3">
            {reviews.map((r, i) => (
              <div key={r._id || i} className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-bold text-yellow-900">{r.buyer?.name || 'Anonymous'}</div>
                  <div className="text-sm text-gray-500">{new Date(r.createdAt || r.time).toLocaleDateString()}</div>
                </div>
                <div className="text-yellow-700 mb-2">
                  {'★'.repeat(r.rating || 0)}
                  {'☆'.repeat(Math.max(0, 5 - (r.rating || 0)))}
                  {' '}
                  <span className="font-semibold">{r.rating}/5</span>
                </div>
                {r.comment && (
                  <div className="text-gray-700">{r.comment}</div>
                )}
                {r.appointment?.petName && (
                  <div className="text-xs text-gray-500 mt-2">
                    Appointment: {r.appointment.petName}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : <div className="text-gray-600">No reviews yet.</div>}
      </div>
      {/* Booking Button */}
      <div className="mt-8 flex justify-center">
        <a href={`/book-appointment/${vet._id}`} className="animal-btn px-8 py-2">Book Appointment</a>
      </div>
    </div>
  );
}
