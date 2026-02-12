import React from 'react';
import { formatCurrency } from '../../utils/buyer/buyerHelpers';

const RecentOrders = ({ orders, onViewAll }) => {
  return (
    <div className="space-y-3">
      {orders.slice(0, 5).map(o => (
        <div key={o._id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-200">
          <div className="flex-1 min-w-0">
            <div className="text-xs font-semibold text-gray-800 truncate">Order #{o._id?.toString().slice(-6) || 'N/A'}</div>
            <div className="text-[10px] text-gray-600">{o.items?.length || 0} items • {o.status}</div>
          </div>
          <div className="text-xs font-bold text-gray-700 ml-2">
            {formatCurrency(o.total)}
          </div>
        </div>
      ))}
      {orders.length === 0 && (
        <div className="text-center py-4 text-gray-500 text-xs">
          No orders yet
        </div>
      )}
      {orders.length > 0 && (
        <div className="pt-3 border-t border-gray-200">
          <div className="flex items-center justify-between text-xs text-yellow-700">
            <span className="font-medium">Click to view all orders</span>
            <span className="font-bold">→</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecentOrders;

