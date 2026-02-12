import React from 'react';
import { useSocket } from '../contexts/SocketContext';

const RealtimeStatus = () => {
  const { isConnected } = useSocket();

  return (
    <div className="fixed top-4 right-4 z-50">
      <div className={`px-3 py-1 rounded-full text-sm font-medium ${
        isConnected 
          ? 'bg-green-100 text-green-800 border border-green-200' 
          : 'bg-red-100 text-red-800 border border-red-200'
      }`}>
        {isConnected ? '🟢 Live Data' : '🔴 Offline'}
      </div>
    </div>
  );
};

export default RealtimeStatus;
