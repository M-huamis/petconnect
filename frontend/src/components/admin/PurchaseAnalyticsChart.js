import React from 'react';

const colors = {
  product: { bg: '#93c5fd', text: '#1e40af' },
  pet: { bg: '#86efac', text: '#065f46' },
  service: { bg: '#fbbf24', text: '#92400e' },
  appointment: { bg: '#c4b5fd', text: '#6b21a8' }
};

const icons = {
  product: '📦',
  pet: '🐾',
  service: '🛎️',
  appointment: '📅'
};

const PurchaseAnalyticsChart = ({ data }) => {
  if (data.length === 0) {
    return (
      <div className="w-full bg-white rounded-3xl p-6 shadow-md border border-gray-200">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="text-sm font-bold text-gray-600 uppercase tracking-wide">Purchase Analytics</div>
            <div className="text-xl font-extrabold text-gray-800">Purchases by Category</div>
          </div>
          <div className="text-2xl">📊</div>
        </div>
        <div className="flex items-center justify-center h-32 text-gray-500">
          <div className="text-center">
            <div className="text-2xl mb-1">📊</div>
            <div className="text-xs">No purchase data available</div>
          </div>
        </div>
      </div>
    );
  }
  
  const maxValue = Math.max(...data.map(item => item.value), 1);
  const total = data.reduce((sum, i) => sum + i.value, 0);

  return (
    <div className="w-full bg-white rounded-3xl p-6 shadow-md border border-gray-200 overflow-hidden">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="text-sm font-bold text-gray-600 uppercase tracking-wide">Purchase Analytics</div>
          <div className="text-xl font-extrabold text-gray-800">Purchases by Category</div>
        </div>
        <div className="text-2xl">📊</div>
      </div>
      <div className="space-y-2.5">
        {data.map((item, index) => {
          const percentage = (item.value / maxValue) * 100;
          const color = colors[item.type] || { bg: '#6b7280', text: '#374151' };
          const icon = icons[item.type] || '📊';
          const purchasePercentage = total > 0 ? ((item.value / total) * 100).toFixed(1) : 0;
          
          return (
            <div key={index} className="space-y-1.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-base">{icon}</span>
                  <span className="text-xs font-semibold text-gray-700">{item.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-gray-500">{item.value} {item.unit || 'purchases'}</span>
                  <span className="text-[8px] font-bold text-gray-600 w-10 text-right">
                    {purchasePercentage}%
                  </span>
                </div>
              </div>
              <div className="w-full bg-gray-100 rounded-full overflow-hidden" style={{ height: '6px' }}>
                <div
                  className="h-full rounded-full transition-all duration-500 ease-out"
                  style={{
                    width: `${percentage}%`,
                    backgroundColor: color.bg
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PurchaseAnalyticsChart;


