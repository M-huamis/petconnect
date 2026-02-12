import React from 'react';
import { MdWarning } from 'react-icons/md';

const WarningIcon = ({ 
  isShadowBanned, 
  hasPendingQuery, 
  hasPendingOrUnderReviewQuery, 
  hasAnyPendingQuery,
  onClick 
}) => {
  if (!isShadowBanned && !hasAnyPendingQuery) return null;

  return (
    <button
      onClick={onClick}
      className="relative p-2 text-orange-600 hover:text-orange-800 rounded-full hover:bg-orange-50 transition-colors"
      title={
        hasPendingOrUnderReviewQuery 
          ? "Request Under Review - Click to view status"
          : hasPendingQuery
          ? "Request Pending - Admin will review it soon. New request not allowed."
          : isShadowBanned
          ? "Your profile is shadow banned. Click to submit resolution request."
          : hasAnyPendingQuery
          ? "You have a pending request. Click to view status."
          : "Warning"
      }
    >
      <MdWarning className="w-6 h-6 animate-pulse" />
      {hasPendingOrUnderReviewQuery && (
        <span className="absolute -top-1 -right-1 bg-blue-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
          !
        </span>
      )}
      {hasPendingQuery && !hasPendingOrUnderReviewQuery && (
        <span className="absolute -top-1 -right-1 bg-yellow-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
          ⏳
        </span>
      )}
    </button>
  );
};

export default WarningIcon;


