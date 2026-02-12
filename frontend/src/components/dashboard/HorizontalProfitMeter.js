import React from 'react';

const HorizontalProfitMeter = ({ data }) => {
  const maxValue = Math.max(...data.map(item => item.value), 1);
  
  const colors = {
    product: { bg: '#3b82f6', text: '#1e40af' },
    pet: { bg: '#10b981', text: '#065f46' },
    service: { bg: '#f59e0b', text: '#92400e' }
  };
  
  const icons = {
    product: '📦',
    pet: '🐾',
    service: '🛎️'
  };

  return (
    <div className="space-y-2.5">
      {data.map((item, index) => {
        const percentage = (item.value / maxValue) * 100;
        const color = colors[item.type] || { bg: '#6b7280', text: '#374151' };
        const icon = icons[item.type] || '📊';
        
        return (
          <div key={index} className="space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-base">{icon}</span>
                <span className="text-xs font-semibold text-gray-700 capitalize">{item.label}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-gray-500">Rs {item.value.toLocaleString()}</span>
                <span className="text-[10px] font-bold text-gray-600 w-10 text-right">
                  {maxValue > 0 ? ((item.value / maxValue) * 100).toFixed(0) : 0}%
                </span>
              </div>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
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
      {data.length === 0 && (
        <div className="text-center py-4 text-gray-500">
          <div className="text-xl mb-1">📊</div>
          <div className="text-xs">No profit data available</div>
        </div>
      )}
    </div>
  );
};

export default HorizontalProfitMeter;

