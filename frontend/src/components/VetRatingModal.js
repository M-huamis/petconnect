import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { MdStar, MdClose } from 'react-icons/md';
import axios from 'axios';
import { toast } from 'react-toastify';

const VetRatingModal = ({ appointment, onClose, onRatingSubmitted }) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating || rating < 1 || rating > 5) {
      toast.error('Please select a rating');
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const vetId = appointment.vet?._id || appointment.vet;
      
      if (!vetId) {
        toast.error('Vet information not found');
        return;
      }

      await axios.post(`/api/vets/${vetId}/reviews`, {
        appointmentId: appointment._id,
        rating,
        comment: comment.trim()
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      toast.success('Thank you for your rating!');
      if (onRatingSubmitted) {
        onRatingSubmitted();
      }
      onClose();
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to submit rating';
      toast.error(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const vetName = appointment.vet?.fullName || appointment.vet?.user?.name || 'Veterinarian';
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Prevent body scroll when modal is open
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  const modalContent = (
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black bg-opacity-50"
      style={{ 
        position: 'fixed', 
        top: 0, 
        left: 0, 
        right: 0, 
        bottom: 0,
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div 
        className="bg-white rounded-2xl shadow-xl max-w-md w-full mx-4 p-6 relative"
        style={{
          zIndex: 10000,
          maxWidth: '28rem',
          margin: '0 1rem'
        }}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition"
        >
          <MdClose className="w-6 h-6" />
        </button>

        <div className="text-center mb-6">
          <div className="text-5xl mb-4">⭐</div>
          <h2 className="text-2xl font-bold text-yellow-900 mb-2">Rate Your Experience</h2>
          <p className="text-gray-600">
            How was your appointment with <span className="font-semibold">{vetName}</span>?
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Star Rating */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3 text-center">
              Your Rating
            </label>
            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className={`transition-transform hover:scale-110 ${
                    star <= rating ? 'text-yellow-500' : 'text-gray-300'
                  }`}
                >
                  <MdStar className="w-10 h-10" />
                </button>
              ))}
            </div>
            <p className="text-center text-sm text-gray-500 mt-2">
              {rating === 5 && 'Excellent'}
              {rating === 4 && 'Very Good'}
              {rating === 3 && 'Good'}
              {rating === 2 && 'Fair'}
              {rating === 1 && 'Poor'}
            </p>
          </div>

          {/* Comment */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your Review (Optional)
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience..."
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 resize-none"
              rows="4"
            />
          </div>

          {/* Submit Button */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
              disabled={submitting}
            >
              Skip
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={submitting}
            >
              {submitting ? 'Submitting...' : 'Submit Rating'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  if (!mounted) return null;

  // Render modal using portal to ensure it's at root level
  return createPortal(modalContent, document.body);
};

export default VetRatingModal;

