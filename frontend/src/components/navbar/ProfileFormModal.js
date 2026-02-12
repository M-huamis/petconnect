import React from 'react';
import { createPortal } from 'react-dom';
import { toast } from 'react-toastify';

const ProfileFormModal = ({
  mounted,
  showProfileFormModal,
  shadowBanInfo,
  hasPendingQuery,
  hasPendingOrUnderReviewQuery,
  profileForm,
  setProfileForm,
  submittingProfile,
  onClose,
  onSubmit
}) => {
  if (!showProfileFormModal || !mounted) return null;

  return createPortal(
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-4 overflow-y-auto"
      style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 9999 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full my-8 max-h-[90vh] flex flex-col">
        <div className="flex-shrink-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center rounded-t-xl">
          <h2 className="text-2xl font-bold text-gray-900">Submit Resolution Request</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl leading-none"
          >
            ✕
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {shadowBanInfo && (
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
              <p className="text-sm text-orange-800 mb-2">
                <strong>⚠️ Your profile is shadow banned.</strong>
              </p>
              <p className="text-xs text-orange-700">
                <strong>Issue:</strong> {shadowBanInfo.issueType || 'Policy Violation'}
              </p>
              <p className="text-xs text-orange-700">
                <strong>Reason:</strong> {shadowBanInfo.issueDescription || 'N/A'}
              </p>
            </div>
          )}
          {hasPendingQuery && !hasPendingOrUnderReviewQuery && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <p className="text-sm text-yellow-800">
                <strong>⏳ Request Pending</strong>
              </p>
              <p className="text-xs text-yellow-700 mt-1">
                Your request has been submitted and is pending admin review. Please wait for admin response.
              </p>
            </div>
          )}
          {hasPendingOrUnderReviewQuery && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-sm text-blue-800">
                <strong>🔄 Request Under Review</strong>
              </p>
              <p className="text-xs text-blue-700 mt-1">
                Your resolution request is currently under review. Please wait for admin response before submitting a new request.
              </p>
            </div>
          )}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Subject *</label>
            <input
              type="text"
              value={profileForm.subject}
              onChange={(e) => setProfileForm({ ...profileForm, subject: e.target.value })}
              className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
              placeholder="e.g., Issue Resolved - Please Review"
              required
              disabled={hasPendingQuery || hasPendingOrUnderReviewQuery}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Message *</label>
            <textarea
              value={profileForm.message}
              onChange={(e) => setProfileForm({ ...profileForm, message: e.target.value })}
              className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
              rows="5"
              placeholder="Explain the situation and how you've resolved the issue..."
              required
              disabled={hasPendingQuery || hasPendingOrUnderReviewQuery}
            />
          </div>
        </div>
        <div className="flex-shrink-0 border-t border-gray-200 px-6 py-4 bg-gray-50 rounded-b-xl">
          <div className="flex gap-3">
            <button
              onClick={onSubmit}
              disabled={submittingProfile || hasPendingQuery || hasPendingOrUnderReviewQuery}
              className="flex-1 px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg font-semibold transition-colors disabled:opacity-50"
            >
              {submittingProfile ? 'Submitting...' : hasPendingOrUnderReviewQuery ? 'Request Under Review' : hasPendingQuery ? 'Request Pending' : 'Submit Request'}
            </button>
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 hover:bg-gray-50 rounded-lg font-semibold transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ProfileFormModal;


