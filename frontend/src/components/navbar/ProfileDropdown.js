import React from 'react';
import { Link } from 'react-router-dom';
import { MdPerson, MdSettings, MdWarning } from 'react-icons/md';

const ProfileDropdown = ({
  user,
  userRole,
  profileDropdownOpen,
  isShadowBanned,
  hasPendingQuery,
  hasPendingOrUnderReviewQuery,
  onClose,
  onSettingsClick,
  onRequestClick,
  onLogout
}) => {
  if (!profileDropdownOpen) return null;

  return (
    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg border border-yellow-100 py-2 z-50">
      <div className="px-4 py-3 border-b border-yellow-100">
        <p className="text-sm font-semibold text-yellow-900">{user.name}</p>
        <p className="text-xs text-yellow-700 capitalize">{user.role}</p>
      </div>
      {isShadowBanned && (
        <button
          onClick={() => {
            if (hasPendingQuery) {
              onClose();
              return;
            }
            if (hasPendingOrUnderReviewQuery) {
              onClose();
              return;
            }
            onRequestClick();
            onClose();
          }}
          className="w-full text-left px-4 py-2 text-sm text-orange-900 hover:bg-orange-50 flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={hasPendingQuery || hasPendingOrUnderReviewQuery}
        >
          <MdWarning className="w-4 h-4" />
          {hasPendingOrUnderReviewQuery ? 'Request Under Review' : hasPendingQuery ? 'Request Pending' : 'Submit Resolution Request'}
        </button>
      )}
      {userRole === 'vet' && (
        <Link
          to="/vet/profile-settings"
          onClick={onClose}
          className="w-full text-left px-4 py-2 text-sm text-yellow-900 hover:bg-yellow-50 flex items-center gap-2 transition-colors"
        >
          <MdSettings className="w-4 h-4" />
          Settings
        </Link>
      )}
      <button
        onClick={onLogout}
        className="w-full text-left px-4 py-2 text-sm text-yellow-900 hover:bg-yellow-50 flex items-center gap-2 transition-colors"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
        </svg>
        Logout
      </button>
    </div>
  );
};

export default ProfileDropdown;


