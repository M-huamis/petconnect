import React from 'react';

const LoadingState = () => {
  return (
    <div className="bg-white border border-yellow-100 rounded-2xl shadow-sm p-12 text-center">
      <div className="flex items-center justify-center gap-2 text-yellow-700">
        <span className="h-2.5 w-2.5 rounded-full bg-yellow-400 animate-pulse" />
        <span className="text-sm font-medium">Loading appointments...</span>
      </div>
    </div>
  );
};

export default LoadingState;

