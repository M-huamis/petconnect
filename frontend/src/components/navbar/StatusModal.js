import React from 'react';
import { createPortal } from 'react-dom';

const StatusModal = ({
  mounted,
  showStatusModal,
  shadowBanInfo,
  userQueries,
  onClose
}) => {
  if (!showStatusModal || !mounted) return null;

  const pendingQueries = userQueries.filter(q => q.status === 'pending');
  const underReviewQueries = userQueries.filter(q => q.status === 'under_review');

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
          <h2 className="text-2xl font-bold text-gray-900">Request Status</h2>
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
          
          {pendingQueries.length > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">⏳</span>
                <h3 className="text-lg font-semibold text-yellow-900">Pending Requests</h3>
              </div>
              <p className="text-sm text-yellow-800 mb-3">
                Your request(s) have been submitted and are pending admin review. Please wait for their response.
              </p>
              
              {pendingQueries.map((query) => (
                <div key={query._id} className="mt-3 p-3 bg-white rounded border border-yellow-200">
                  <p className="text-sm font-semibold text-gray-900">{query.subject}</p>
                  <p className="text-xs text-gray-600 mt-1">{query.message}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    Submitted: {new Date(query.createdAt).toLocaleString()}
                  </p>
                  {query.queryType && (
                    <span className="inline-block mt-2 px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded">
                      {query.queryType === 'issue_resolution' ? 'Issue Resolution' : query.queryType === 'appeal' ? 'Appeal' : 'Other'}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          {underReviewQueries.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">🔄</span>
                <h3 className="text-lg font-semibold text-blue-900">Request Under Review</h3>
              </div>
              <p className="text-sm text-blue-800 mb-3">
                Your resolution request is currently being reviewed by our admin team. Please wait for their response.
              </p>
              
              {underReviewQueries.map((query) => (
                <div key={query._id} className="mt-3 p-3 bg-white rounded border border-blue-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-semibold text-gray-900">{query.subject}</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      query.status === 'under_review' 
                        ? 'bg-blue-100 text-blue-800' 
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {query.status === 'under_review' ? 'Under Review' : 'Pending'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 mb-2">{query.message}</p>
                  <p className="text-xs text-gray-500">
                    Submitted: {new Date(query.createdAt).toLocaleString()}
                  </p>
                  {query.reviewedAt && (
                    <p className="text-xs text-gray-500 mt-1">
                      Last reviewed: {new Date(query.reviewedAt).toLocaleString()}
                    </p>
                  )}
                  {query.adminResponse && (
                    <div className="mt-2 p-2 bg-gray-50 rounded text-xs text-gray-700">
                      <strong>Admin Response:</strong> {query.adminResponse}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
          
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <p className="text-xs text-yellow-800">
              <strong>Note:</strong> You cannot submit a new request while your current request is under review. Please wait for the admin's decision.
            </p>
          </div>
        </div>
        <div className="flex-shrink-0 border-t border-gray-200 px-6 py-4 bg-gray-50 rounded-b-xl">
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-semibold transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default StatusModal;


